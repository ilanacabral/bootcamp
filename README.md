# Stellar Account Manager

Este projeto consiste em um script Node.js que automatiza o processo inicial de criação de contas na rede Stellar (Testnet). O script gera um par de chaves, financia a conta através do Friendbot, decodifica o envelope XDR da transação de criação e consulta o saldo final.

## 🚀 Funcionalidades

- **Geração de Keypair**: Cria uma chave pública (Public Key) e uma chave secreta (Secret Key) aleatórias.
- **Financiamento Automático (Friendbot)**: Solicita 10.000 XLM à Testnet para ativar a conta recém-criada.
- **Decodificação de XDR**: Analisa o envelope XDR retornado pelo Friendbot, extraindo e explicando detalhes como:
  - Conta de Origem
  - Número de Sequência
  - Taxas (Fees)
  - Operações (Create Account)
  - Assinaturas
- **Consulta Horizon**: Verifica o saldo final e o número de sequência diretamente nos servidores da Stellar.

## 📋 Pré-requisitos

- [Node.js](https://nodejs.org/) (v18 ou superior recomendado)
- npm (gerenciador de pacotes do Node)

## 🔧 Instalação

1. Clone ou acesse o diretório do projeto:
   ```bash
   cd /home/ilana/workspace/nearx26/bootcamp-stellar-init
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

## 💻 Como Usar

Para executar o script e ver todo o processo em ação, basta rodar:

```bash
node StellarAccountManager.js
```

## 📄 Estrutura do Código

- `StellarAccountManager.js`: Arquivo principal contendo a classe `StellarAccountManager` com toda a lógica de geração, financiamento, decodificação e consulta.
- `package.json`: Configurações do projeto e dependências (inclui o `stellar-sdk`).

## 🛠️ Tecnologias Utilizadas

- **[stellar-sdk](https://github.com/stellar/js-stellar-sdk)**: Biblioteca oficial para interação com a rede Stellar.
- **Stellar Horizon API**: Para consultas e submissões na rede.
- **Friendbot API**: Para financiamento de contas em ambiente de teste.

---
Desenvolvido como parte do bootcamp de aprendizado Stellar.
