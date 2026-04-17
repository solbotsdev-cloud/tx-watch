import "dotenv/config";
import bs58 from "bs58";
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";

const conn = new Connection(process.env.HELIUS_RPC_URL!, "confirmed");

const parse = (k: string) =>
  k.startsWith("[") ? Uint8Array.from(JSON.parse(k)) : bs58.decode(k);

const sender = Keypair.fromSecretKey(parse(process.env.SENDER_SECRET_KEY!));

const recipient = process.env.RECIPIENT_PUBLIC_KEY
  ? new PublicKey(process.env.RECIPIENT_PUBLIC_KEY)
  : Keypair.fromSecretKey(parse(process.env.RECIPIENT_SECRET_KEY!)).publicKey;

//----------------------------------------------------------------------------------------------------------------//
const lamports = Math.floor(Number(process.env.AMOUNT_SOL || 0.0001) * 1e9);

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

async function confirm(sig: string) {
  while (true) {
    const s = (await conn.getSignatureStatuses([sig])).value[0];
    console.log(s?.confirmationStatus);
    if (s?.confirmationStatus === "confirmed" || s?.confirmationStatus === "finalized") return;
    await sleep(500);
  }
}

(async () => {
  const { blockhash } = await conn.getLatestBlockhash();

  const tx = new Transaction({
    feePayer: sender.publicKey,
    recentBlockhash: blockhash,
  }).add(
    SystemProgram.transfer({
      fromPubkey: sender.publicKey,
      toPubkey: recipient,
      lamports,
    })
  );

  tx.sign(sender);
  const sig = bs58.encode(tx.signature!);

  await conn.sendRawTransaction(tx.serialize());
  await confirm(sig);

  console.log("Done:", sig);
})();