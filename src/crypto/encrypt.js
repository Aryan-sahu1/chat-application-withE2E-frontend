import nacl from "tweetnacl";
import * as util from "tweetnacl-util";

export function encryptMessage(message, receiverPublicKey, senderPrivateKey) {
console.log("Receiver Public Keyssss:", receiverPublicKey);
console.log("Sender Private Keyssss:", senderPrivateKey);

console.log(util.decodeBase64(receiverPublicKey).length,"aaaa");
console.log(util.decodeBase64(senderPrivateKey).length,"bbbb");
    const nonce = nacl.randomBytes(24);

    const encrypted = nacl.box(

        util.decodeUTF8(message),

        nonce,

        util.decodeBase64(receiverPublicKey),

        util.decodeBase64(senderPrivateKey)

    );

    return {

        message: util.encodeBase64(encrypted),

        nonce: util.encodeBase64(nonce)

    };

}