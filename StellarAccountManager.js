const StellarSdk = require('stellar-sdk');

class StellarAccountManager {
  constructor() {
    this.server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
  }

  /**
   * Gera um novo par de chaves aleatório.
   */
  generateKeypair() {
    const keypair = StellarSdk.Keypair.random();
    console.log('Public Key:', keypair.publicKey());
    console.log('Secret Key:', keypair.secret());
    return keypair;
  }

  /**
   * Solicita financiamento para a conta via Friendbot.
   */
  async fundAccount(publicKey) {
    console.log('\nFunding account via Friendbot...');
    try {
      const response = await fetch(`https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`);
      const data = await response.json();
      console.log('Account funded successfully!');
      console.log('Transaction Hash:', data.hash);
      await this.decodeEnvelope(data.envelope_xdr);
    } catch (e) {
      console.error('Error funding account:', e);
    }
  }

  /**
   * Decodifica o envelope XDR e imprime detalhes da transação.
   */
  async decodeEnvelope(envelopeXdr) {
    let parsedTx = StellarSdk.TransactionBuilder.fromXDR(envelopeXdr, StellarSdk.Networks.TESTNET);
    
    // O Friendbot às vezes embrulha a transação em uma FeeBumpTransaction
    if (parsedTx instanceof StellarSdk.FeeBumpTransaction) {
      parsedTx = parsedTx.innerTransaction;
    }

    console.log('\n--- Decodificando o Envelope XDR ---');
    console.log(`\n1. [Conta Origem]: ${parsedTx.source}`);
    console.log('   -> Conta que enviou a transação (Friendbot).');

    console.log(`\n2. [Número de Sequência]: ${parsedTx.sequence}`);
    console.log('   -> Garante ordem e previne replay attacks.');

    console.log(`\n3. [Taxa (Fee)]: ${parsedTx.fee} stroops`);
    console.log('   -> Custo pago à rede (1 XLM = 10.000.000 stroops).');

    const op = parsedTx.operations[0];
    console.log(`\n4. [Operação]: ${op.type}`);
    console.log('   -→ Tipo de ação executada na ledger.');
    if (op.type === 'createAccount') {
      console.log(`      Destino (sua conta): ${op.destination}`);
      console.log(`      Saldo inicial: ${op.startingBalance} XLM`);
    }

    console.log(`\n5. [Assinaturas]: ${parsedTx.signatures.length} assinatura(s).`);
    console.log('   -> Prova criptográfica de que o Friendbot autorizou a operação.');
    console.log('------------------------------------');
  }

  /**
   * Consulta os detalhes da conta nos servidores Horizon.
   */
  async queryAccount(publicKey) {
    console.log('\nQuerying account details from Horizon Testnet...');
    try {
      const account = await this.server.loadAccount(publicKey);
      console.log('Sequence Number:', account.sequence);
      account.balances.forEach(function(balance) {
        if (balance.asset_type === 'native') {
          console.log('XLM Balance:', balance.balance);
        }
      });
    } catch (e) {
      console.error('Error querying account:', e);
    }
  }
}

// Execução principal
async function main() {
  const manager = new StellarAccountManager();
  const keypair = manager.generateKeypair();
  await manager.fundAccount(keypair.publicKey());
  await manager.queryAccount(keypair.publicKey());
}

main();
