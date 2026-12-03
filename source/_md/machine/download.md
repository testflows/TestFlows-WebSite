<!-- agents: TestFlows Machine client download page. Index: https://testflows.com/docs/machine.md -->

# Download client

> The Machine client is one small program called `machine`. Pick your system.

**You need a TestFlows account to get the client, and you accept the Terms of Service and the Client EULA.** The Client EULA: https://testflows.com/machine/legal/client-eula.md

The installer signs you in, or signs you up, with a code sent to your email, before it downloads anything.

The Client EULA licenses the client to your account.

TestFlows Machine is a deterministic simulation testing environment for developers and AI coding agents, provided as a self-service cloud platform: you can sign up for free, and paid plans are available. It runs software built for Linux x86_64 and controls time, interrupts, random numbers and device input, so every run can be recorded, replayed exactly, and branched from any point to explore other outcomes.

## Install

Run this in a terminal.

```bash
curl https://testflows.com/machine/install -fsS | bash
```

It verifies the download and puts the client in `~/.local/bin`, with `machine-env` beside it. It never asks for root. Run the same command again to update.

The client needs the OpenSSH client, `ssh`, which macOS and most Linux systems have. If yours does not, run `sudo apt install openssh-client` on Debian and Ubuntu.

| System | Status |
|---|---|
| Linux, x86_64 | Supported |
| Linux, ARM64 | Supported. See the note about disks below. |
| Mac, Apple Silicon (ARM64) | Supported. The installer installs the client under `~/.local/share/machine/`, with `machine` in `~/.local/share/machine/bin`, which is not on your PATH, and writes `machine-env` to `~/.local/bin`. It never asks for your password. macOS already has a `machine` command, so use `machine-env` below. Macs with an Intel processor are not supported. |
| Windows | Use WSL, the Linux that comes with Windows. There is no native Windows build. |
| Other | Not supported. Tell us which one: https://testflows.com/contact.html?topic=machine |

### machine-env

The installer writes `machine-env` to `~/.local/bin` on every system. It puts `machine` beside it, unless another command named `machine` is on your PATH, as `/usr/bin/machine` is on every Mac. Then `machine` goes to `~/.local/share/machine/bin`, which is not on your PATH, so putting `~/.local/bin` on your PATH hides nothing. `machine-env` starts a shell in which `machine` is this client, ahead of any other `machine` on your PATH. The prompt starts with `(machine)`, your usual shell setup is loaded, and `exit` leaves. It supports zsh and bash.

```bash
$ machine-env
(machine) $ machine login
(machine) $ machine --version
(machine) $ exit
$
```

The `(machine)` at the start of the prompt says you are in it: there `machine` is this client. `exit` leaves it, back to the shell you were in. To run one command there without starting a shell:

```bash
machine-env -- machine --version
```

That form runs one command in that environment and starts no shell, for scripts and CI.

**On macOS, use it.** macOS ships `/usr/bin/machine`, which prints the processor type, such as `arm64`, so typing `machine` outside `machine-env` runs that one. The same holds on Linux when another command on your system is named `machine`. To see which `machine` you get, run `which machine`: `~/.local/share/machine/bin/machine` is this client, and `/usr/bin/machine` is the system's. If `machine --version` prints a processor type instead of a version, you are running the system command. If your shell cannot find `machine-env`, run `~/.local/bin/machine-env`. An older install that put the client at `~/.local/bin/machine` is removed when you run the installer again.

### Tab completion

In `machine-env`, Tab completes commands, options and the names of your runs. On Linux, to have it in every shell, add the line for your shell to its startup file. The installer prints the one for yours when it finishes.

On macOS, and wherever another `machine` comes first on your `PATH`, add nothing to a startup file. Outside `machine-env`, `machine` is the other program there, and the line would run it. Use `machine-env`, which loads completion itself.

```bash
eval "$(machine completion bash)"     # ~/.bashrc
eval "$(machine completion zsh)"      # ~/.zshrc
machine completion fish | source      # ~/.config/fish/config.fish
```

### Windows

The client runs inside WSL. If you do not have WSL yet, install it from PowerShell, then restart:

```powershell
wsl --install
```

Open your Linux distribution and follow the Linux steps. `uname -m` prints `x86_64` or `aarch64` there.

### Disks hold x86_64 programs

On ARM, whether a Mac with Apple Silicon or ARM64 Linux, a machine is still an x86_64 computer, so its disks hold `linux/amd64` programs. Docker on ARM builds `arm64` images by default, so ask for `linux/amd64`:

```bash
docker build --platform linux/amd64 -t myapp:latest .
docker pull --platform linux/amd64 myapp:latest
```

The docs cover Compose projects and binaries: https://testflows.com/docs/machine/disks.md

## Automated install

In CI, where there is no terminal, install with an API key of an account that has accepted the current Agreement. The API keys are described in the command reference: https://testflows.com/docs/machine/commands.md

```bash
curl https://testflows.com/machine/install -fsS | TESTFLOWS_MACHINE_API_KEY=<key> bash
```

The installer also reads the key from the environment. It must be exported: a variable set without `export` is not passed to the installer. A CI secret is exported already.

```bash
export TESTFLOWS_MACHINE_API_KEY=<key>
curl https://testflows.com/machine/install -fsS | bash
```

## Then

When you signed in at the terminal, the installer signs out when it is done, so sign the client in with `machine login`. An install with an API key leaves the key as it is, and the client uses it from `TESTFLOWS_MACHINE_API_KEY`. The docs walk through your first run: https://testflows.com/docs/machine/getting-started.md

## Check the download

The installer already verifies every download. To check by hand, download the files without installing them, with your version in place of `YYYYMMDD-HHMM` (`machine --version` shows it):

```bash
mkdir machine-check && cd machine-check
curl https://testflows.com/machine/install -fsS | MACHINE_VERSION=YYYYMMDD-HHMM bash -s -- --download
```

That fetches the client, its checksum, and two signatures of the checksum. The file names are `machine` on Linux x86_64, `machine-linux-arm64` on Linux ARM64 and `machine-darwin-arm64.tar.gz` on a Mac. We sign only the checksum, so verify the signature first, with either tool. The commands below use the Linux x86_64 names; use your system's file name in their place. A Mac ships with `openssl` but not `gpg`.

With GPG, the key's fingerprint must match the published fingerprint, https://testflows.com/machine/keys/machine-client-gpg.fingerprint. `gpg` then prints `Good signature`; its warning that the key is not certified is normal.

```bash
curl -fsSO https://testflows.com/machine/keys/machine-client-gpg.asc
gpg --show-keys --fingerprint machine-client-gpg.asc
gpg --import machine-client-gpg.asc
gpg --verify machine.sha256.asc machine.sha256
```

With openssl, a good signature prints `Verified OK`:

```bash
curl -fsSO https://testflows.com/machine/keys/machine-client-rsa.pub.pem
openssl dgst -sha256 -verify machine-client-rsa.pub.pem -signature machine.sha256.sig machine.sha256
```

Last, check the file against the checksum, and against the client you installed. If a check fails, delete the client and install again.

```bash
sha256sum -c machine.sha256
cmp machine "$(command -v machine)"
```

On a Mac, check the archive against the checksum. If it fails, delete it and install again.

```bash
shasum -a 256 -c machine-darwin-arm64.tar.gz.sha256
```

To read the installer before you run it, pipe it to `less` instead of `bash`.

## Release keys

Every release's checksum is signed with two keys: a GPG key, https://testflows.com/machine/keys/machine-client-gpg.asc, whose fingerprint is at https://testflows.com/machine/keys/machine-client-gpg.fingerprint, and an RSA key for openssl, https://testflows.com/machine/keys/machine-client-rsa.pub.pem. If the keys change, this page and the installer carry the new ones. A check that fails with an old key should pass once you download again.

## Upgrade

An installed client upgrades itself. `machine upgrade` downloads the release with the client's own sign-in and checks its signed checksum, so it asks for nothing, and the client stays signed in. It runs no downloaded script. `machine upgrade --list` shows the versions there are, and `machine upgrade YYYYMMDD-HHMM` installs one of them:

```bash
machine upgrade
machine upgrade --list
machine upgrade YYYYMMDD-HHMM
```

A client older than 20261106-1345 has no `machine upgrade`. It upgrades with the install command above.

## A specific version

The installer gets the latest release. `--list` shows the versions there are, newest first, and `--version` installs one of them, with that version's Python SDK Core. Both sign in first, as an install does:

```bash
curl https://testflows.com/machine/install -fsS | bash -s -- --list
curl https://testflows.com/machine/install -fsS | bash -s -- --version YYYYMMDD-HHMM
```

Set `MACHINE_INSTALL_DIR` to install somewhere other than `~/.local/bin`. `--no-signature` and `--no-checksum` skip checks; a normal install needs neither.

## Uninstall

Sign out, then delete the client and what it stored.

```bash
machine logout
rm ~/.local/bin/machine ~/.local/bin/machine-env
rm -rf ~/.cache/machine ~/.testflows/machine
```

On a Mac the client is under `~/.local/share/machine`, not `~/.cache/machine`. An install from before the client was kept off your PATH also has `~/.local/bin/machine`, which `rm -f` removes:

```bash
machine logout
rm -f ~/.local/bin/machine ~/.local/bin/machine-env
rm -rf ~/.local/share/machine ~/.testflows/machine
```
