import * as bip39 from "bip39";

const mnemonic = bip39.generateMnemonic();
console.log(mnemonic);
console.log("Valid:", bip39.validateMnemonic(mnemonic));