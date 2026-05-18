const StellarSdk = require('stellar-sdk');

const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');

async function fundAccount(publicKey) {
  console.log(`Funding account ${publicKey} via Friendbot...`);
  const response = await fetch(`https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`);
  await response.json();
  console.log(`Account ${publicKey} funded!`);
}

async function main() {
  // 1. Setup accounts
  const sourceKeypair = StellarSdk.Keypair.random(); // This will act as our sender and issuer
  const destinationKeypair = StellarSdk.Keypair.random(); // This is the new account

  console.log('Source/Issuer Public Key:', sourceKeypair.publicKey());
  console.log('Destination Public Key:', destinationKeypair.publicKey());

  // Fund the source account so it exists and has XLM
  await fundAccount(sourceKeypair.publicKey());

  // Load the source account to get its sequence number
  const sourceAccount = await server.loadAccount(sourceKeypair.publicKey());

  // Define the USDC asset (using sourceKeypair as issuer for simplicity)
  const usdcAsset = new StellarSdk.Asset('USDC', sourceKeypair.publicKey());

  // 2. Build the transaction
  console.log('Building the transaction...');
  const transaction = new StellarSdk.TransactionBuilder(sourceAccount, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: StellarSdk.Networks.TESTNET,
  })
    // Op 1: Create the new account
    .addOperation(StellarSdk.Operation.createAccount({
      destination: destinationKeypair.publicKey(),
      startingBalance: "2", // 2 XLM to cover base reserve and trustline reserve
    }))
    // Op 2: Add trustline for USDC (source of this operation is the new account)
    .addOperation(StellarSdk.Operation.changeTrust({
      asset: usdcAsset,
      source: destinationKeypair.publicKey(),
    }))
    // Op 3: Send 10 USDC from source to the new account
    .addOperation(StellarSdk.Operation.payment({
      destination: destinationKeypair.publicKey(),
      asset: usdcAsset,
      amount: "10",
    }))
    // Set a timeout
    .setTimeout(30)
    .build();

  // 3. Sign the transaction
  // The transaction needs to be signed by the source account (to pay fees and authorize the tx/create/payment)
  // AND the destination account (to authorize the changeTrust operation)
  transaction.sign(sourceKeypair);
  transaction.sign(destinationKeypair);

  // 4. Submit the transaction
  console.log('Submitting the transaction...');
  try {
    const response = await server.submitTransaction(transaction);
    console.log('Transaction successful!');
    console.log('Transaction hash:', response.hash);

    // Verify the balance of the destination account
    const destAccount = await server.loadAccount(destinationKeypair.publicKey());
    console.log('\nDestination Account Balances:');
    destAccount.balances.forEach(balance => {
      if (balance.asset_type === 'native') {
        console.log(`XLM: ${balance.balance}`);
      } else {
        console.log(`${balance.asset_code}: ${balance.balance} (Issuer: ${balance.asset_issuer})`);
      }
    });

  } catch (error) {
    console.error('Transaction failed!');
    if (error.response && error.response.data) {
      console.error(JSON.stringify(error.response.data.extras.result_codes, null, 2));
    } else {
      console.error(error);
    }
  }
}

main();
