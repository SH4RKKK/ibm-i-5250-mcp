const ALLOWED = new Set([
  "call", "strdbg", "enddbg",
  "chgcurlib", "addlible", "rmvlible", "chglibl",
  "dsplibl", "edtlibl", "signoff",
]);

// The command name, without prompt prefixes (?, ??, ?*, ?<, ?>) or a library qualifier.
function verbOf(command: string): string {
  const first = command.trim().split(/\s+/)[0] || "";
  const unprompted = first.replace(/^[?]+[*<>?]?/, "");
  return unprompted.slice(unprompted.lastIndexOf("/") + 1).toLowerCase();
}

export function assertCommandAllowed(
  command: string,
  opts: { restricted: boolean; allowedCl: string[]; blockedCl: string[] },
): void {
  if (!command.trim()) return;
  const verb = verbOf(command);

  if (opts.restricted) {
    if (/^\d+$/.test(command.trim()) || ALLOWED.has(verb) || opts.allowedCl.includes(verb)) return;
    const why = verb
      ? `"${verb}" is not on the allowlist`
      : `"${command.trim()}" does not start with a command this can recognise`;
    throw new Error(
      `restricted mode: ${why}, so it will not be typed. ` +
        `Allowed here: menu option numbers, ${[...ALLOWED, ...opts.allowedCl].join(", ")}. ` +
        `Add the verb to IBMI_ALLOWED_CL if the program under test needs it, or unset ` +
        `IBMI_RESTRICTED to lift the mode.`,
    );
  }

  if (verb && opts.blockedCl.includes(verb)) {
    throw new Error(
      `"${verb}" is on IBMI_BLOCKED_CL, so it will not be typed on a command line. ` +
        `The profile's authority on the box is what actually protects it.`,
    );
  }
}
