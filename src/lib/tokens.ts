import { randomBytes } from "crypto";

export const createUserToken = () => randomBytes(24).toString("base64url");
