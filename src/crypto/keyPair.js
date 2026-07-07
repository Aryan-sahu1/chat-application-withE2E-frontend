import nacl from "tweetnacl";
import * as util from "tweetnacl-util";

export function generateKeyPair() {

    const pair = nacl.box.keyPair();

    return {

        publicKey: util.encodeBase64(pair.publicKey),

        privateKey: util.encodeBase64(pair.secretKey)

    };

}