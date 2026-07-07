import nacl from "tweetnacl";
import * as util from "tweetnacl-util";

export const decryptMessage = (
    encryptedMessage,
    nonce,
    senderPublicKey,
    receiverPrivateKey
) => {
// console.log("Sender Public Key:", senderPublicKey);
// console.log("Receiver Private Key:", receiverPrivateKey);
// console.log("Encrypted Message:", encryptedMessage);
// console.log("Nonce:", nonce);
// console.log(util.decodeBase64(senderPublicKey).length,"ffff");
// console.log(util.decodeBase64(receiverPrivateKey).length,"eee");
    const decrypted = nacl.box.open(

        util.decodeBase64(encryptedMessage),

        util.decodeBase64(nonce),

        util.decodeBase64(senderPublicKey),

        util.decodeBase64(receiverPrivateKey)

    );
console.log(decrypted, "decrypted messagecccccc");
    if (!decrypted) {

        throw new Error("Decrypt failed");

    }

    return util.encodeUTF8(decrypted);

};