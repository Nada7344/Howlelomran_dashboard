import bcrypt from "bcrypt";
import { BCRYPT_SALT_ROUNDS } from "../../../../config/config.service.js";

export const generateHash = (plaintext) => bcrypt.hash(plaintext, BCRYPT_SALT_ROUNDS);

export const compareHash = (plaintext, hash) => bcrypt.compare(plaintext, hash);
