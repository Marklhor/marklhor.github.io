export function isHiddenRepository(owner, name) {
    return /^makivia$/i.test(name) || (owner + "/" + name).toLowerCase() === "marklhor/simplon-powerbi-projet01";
}
