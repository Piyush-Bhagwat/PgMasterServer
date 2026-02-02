export enum RandomCharMode {
    NUMERIC = "numeric",
    STRING = "string",
    ALPHANUMERIC = "alphanumeric",
}

export function sluggify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");
}

export function generatePgCode(name: string, random: boolean = false): string {
    const slugName = sluggify(name);
    if (!random) return slugName;

    return (
        slugName.slice(0, 8) +
        generateRandomCharacters(5, RandomCharMode.STRING)
    );
}

export function generateRandomCharacters(
    len: number = 5,
    mode: RandomCharMode,
): string {
    const characters = CHAR_SETS[mode];

    if (!characters) {
        throw new Error("Invalid random character mode");
    }

    let result = "";

    for (let i = 0; i < len; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        result += characters[randomIndex];
    }

    return result;
}

const CHAR_SETS = {
    [RandomCharMode.NUMERIC]: "0123456789",
    [RandomCharMode.STRING]:
        "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
    [RandomCharMode.ALPHANUMERIC]:
        "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
};
