import { formLimits } from "./rules";
export function normalizeFirstName(input) {
    const name = input.trim().normalize("NFC");
    if (name.length > formLimits.firstName || /[^\u0020-\u00ffŒœ’–—]/u.test(name)) return null;
    return name;
}
