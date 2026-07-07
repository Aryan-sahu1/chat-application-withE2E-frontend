import nacl from "tweetnacl";
import * as util from "tweetnacl-util";

export const generateKeys = () => {

    const oldPrivate = localStorage.getItem("privateKey");
    const oldPublic = localStorage.getItem("publicKey");

    if (oldPrivate && oldPublic) {
        return {
            privateKey: oldPrivate,
            publicKey: oldPublic
        };
    }

    const pair = nacl.box.keyPair();

    const publicKey = util.encodeBase64(pair.publicKey);
    const privateKey = util.encodeBase64(pair.secretKey);

    localStorage.setItem("privateKey", privateKey);
    localStorage.setItem("publicKey", publicKey);

    return {
        privateKey,
        publicKey
    };
};