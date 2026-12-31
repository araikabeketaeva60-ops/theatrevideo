export default { join: (...p: string[]) => p.filter(Boolean).join("/"), resolve: (p: string) => p };
