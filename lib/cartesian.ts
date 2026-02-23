
export function generateCartesianProduct<T>(arrays: T[][]): T[][] {
    return arrays.reduce<T[][]>(
        (a, b) => a.flatMap((d) => b.map((e) => [...d, e])),
        [[]]
    );
}

// Specific helper for our product options
// options: [{ name: "Color", values: ["Red", "Blue"] }, { name: "Size", values: ["S", "M"] }]
// returns: [{ Color: "Red", Size: "S" }, { Color: "Red", Size: "M" }, ...]
export function generateProductVariants(options: { name: string; values: string[] }[]) {
    if (options.length === 0) return [];
    if (options.every((opt) => opt.values.length === 0)) return [];

    // 1. Extract values arrays: [["Red", "Blue"], ["S", "M"]]
    const valuesArrays = options.map((opt) => opt.values);

    // 2. Generate Cartesian Product
    const cartesian = generateCartesianProduct(valuesArrays);

    // 3. Map back to keys matches
    // cartesian row: ["Red", "S"]
    return cartesian.map((combination) => {
        const variantObj: Record<string, string> = {};
        options.forEach((opt, index) => {
            variantObj[opt.name] = combination[index] as string;
        });
        return variantObj;
    });
}
