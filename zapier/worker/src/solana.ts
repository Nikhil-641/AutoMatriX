import SOLANA from '@solana/web3.js';

export const SendSol = async (to:string, amount: string) => {
const { Connection, PublicKey, LAMPORTS_PER_SOL, clusterApiUrl } = SOLANA;
const SOLANA_CONNECTION = new Connection(clusterApiUrl('devnet'));
const WALLET_ADDRESS = to; //👈 Replace with your wallet address

const AIRDROP_AMOUNT = parseFloat(amount) * LAMPORTS_PER_SOL; // 1 SOL 

(async () => {
    console.log(`Requesting airdrop for ${WALLET_ADDRESS}`);
    try{
    const signature = await SOLANA_CONNECTION.requestAirdrop(
        new PublicKey(WALLET_ADDRESS),
        AIRDROP_AMOUNT
    );

    console.log(`Tx Complete: https://explorer.solana.com/tx/${signature}?cluster=devnet`)
    }catch(error){
        console.log(error)
    }
})();
}