// Version counter for the redirect rules. Saving or deleting a rule bumps it,
// so the middleware reloads its cache on the next request instead of waiting for the timer.
// Kept in its own file so the model can import it without a circular import.
let version = 0;

export const bumpRedirectVersion = () => {
    version += 1;
};

export const getRedirectVersion = () => version;
