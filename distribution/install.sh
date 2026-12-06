#!/bin/sh
set -eu

DEFAULT_BASE_URL='https://b-hs.github.io/Sharpening/'
INSTALLER_FILE='install.sh'
BUNDLE_NAME='sharpening-skills'
PRODUCT_TITLE='Sharpening skills'
PRODUCT_TAGLINE='Agent skills for building with the Sharpening design system.'
MANIFEST_FILE='manifest.txt'
MANIFEST_FORMAT='1'
MANIFEST_MAX_BYTES=65536
CHECKSUM_SUFFIX='.sha256'
MARKER_FILE='.sharpening-skills'
MARKER_SOURCE='sharpening-skills'
TOOL_ORDER='claude opencode gemini'
EXIT_FAILURE=1
EXIT_USAGE=2
EXIT_CANCELLED=1
EXIT_SIGHUP=129
EXIT_SIGINT=130
EXIT_SIGTERM=143
EXIT_SIGQUIT=131
CURL_CONNECT_TIMEOUT=15
CURL_MAX_TIME=300
CURL_RETRY=2
ESCAPE_SEQUENCE_LIMIT=16
FINAL_BYTE_MIN=64
FINAL_BYTE_MAX=126
SPINNER_DELAY=0.1
SPINNER_FRAMES_UTF8='⠋ ⠙ ⠹ ⠸ ⠼ ⠴ ⠦ ⠧ ⠇ ⠏'
SPINNER_FRAMES_ASCII="| / - \\"
DEFAULT_COLUMNS=80
DEFAULT_ROWS=24
HINT_INDENT=2
WRAP_MARGIN=6
MIN_WRAP_WIDTH=20
ACTION_WIDTH=13
TOOL_LABEL_WIDTH=12
DETECTION_WIDTH=13
SCOPE_LABEL_WIDTH=19
ANSWER_LABEL_WIDTH=8
LOG_TAIL_LINES=5
MAX_BYTES_DIGITS=12
SHA256_LENGTH=64
COMMIT_LENGTH=40
BYTES_PER_KB=1024
HOME_SYMBOL='~'

usage() {
    cat <<EOF
Sharpening skills installer

Installs the Sharpening agent skills for Claude Code, OpenCode and Gemini CLI.
Without options it opens an interactive installer in your terminal.

Usage:
  curl -fsSL ${DEFAULT_BASE_URL}${INSTALLER_FILE} | sh
  curl -fsSL ${DEFAULT_BASE_URL}${INSTALLER_FILE} | sh -s -- [options]
  sh ${INSTALLER_FILE} [options]

Options:
  -y, --yes           Install without questions. Defaults: project scope, the tools
                      found on this machine (Claude Code if none), every skill.
  --scope <scope>     project (default) or user.
  --dir <path>        Project folder for --scope project. Default: current folder.
  --tools <list>      Comma-separated tools: claude, opencode, gemini.
  --skills <list>     Comma-separated skill names. See --list.
  --force             Replace skill folders that this installer did not create.
  --uninstall         Remove the skill folders that this installer created.
  --list              Print the available skills and the bundle version.
  --base-url <url>    Download from another address. Default: ${DEFAULT_BASE_URL}
  --no-color          Do not use colors. NO_COLOR is honored too.
  --version           Print the bundle version.
  -h, --help          Print this help.

Install locations:    project scope              user scope
  Claude Code         <dir>/.claude/skills       ~/.claude/skills
  Gemini CLI          <dir>/.agents/skills       ~/.agents/skills
  OpenCode            reads the folders above; when it is the only tool chosen:
                      <dir>/.opencode/skills     ~/.config/opencode/skills

Environment:
  SHARPENING_SKILLS_BASE_URL   Same as --base-url.
  NO_COLOR                     Disables colors when set to a non-empty value.
EOF
}

init_constants() {
    ESC=$(printf '\033')
    CR=$(printf '\r')
    TAB=$(printf '\t')
    NL='
'
    C1_PATTERN="$(printf '\302')[$(printf '\200')-$(printf '\237')]"
}

init_state() {
    OPT_HELP=0
    OPT_VERSION=0
    OPT_YES=0
    OPT_FORCE=0
    OPT_UNINSTALL=0
    OPT_LIST=0
    OPT_NO_COLOR=0
    OPT_SCOPE=''
    OPT_DIR=''
    OPT_TOOLS=''
    OPT_SKILLS=''
    OPT_BASE_URL=''
    MODE=''
    TUI_ACTIVE=0
    TTY_SAVED=''
    CAN_ANIMATE=0
    TERM_COLUMNS=$DEFAULT_COLUMNS
    TERM_ROWS=$DEFAULT_ROWS
    DRAWN_LINES=0
    BLOCK=''
    BLOCK_LINES=0
    BLOCK_COMPACT=''
    BLOCK_COMPACT_LINES=0
    BG_PID=''
    WORK_DIR=''
    STAGE_PATH=''
    SWAP_OLD=''
    SWAP_TARGET=''
    INSTALL_STARTED=0
    BASE_COUNT=0
    BASE_1=''
    BASE_2=''
    BASE_3=''
    BASE_KEY_1=''
    BASE_KEY_2=''
    BASE_KEY_3=''
    BASE_LABEL_1=''
    BASE_LABEL_2=''
    BASE_LABEL_3=''
    SCOPE=''
    SEL_TOOLS=''
    SEL_SKILLS=''
    M_VERSION=''
    M_COMMIT=''
    M_ZIP=''
    M_SHA256=''
    M_BYTES=''
    M_SKILLS=''
    TITLE_WIDTH=0
    N_ACTIVE=0
    N_SKIP=0
    S_RESET=''
    S_BOLD=''
    S_DIM=''
    S_ACCENT=''
    S_OK=''
    S_WARN=''
    S_ERR=''
    E_RESET=''
    E_ERR=''
    CLR_EOL=''
}

setup_styles() {
    S_RESET='' S_BOLD='' S_DIM='' S_ACCENT='' S_OK='' S_WARN='' S_ERR=''
    E_RESET='' E_ERR=''
    CLR_EOL=''
    CAN_ANIMATE=0
    if [ -t 1 ] && [ "${TERM:-}" != dumb ]; then
        CAN_ANIMATE=1
        CLR_EOL="${ESC}[K"
    fi
    if [ "$OPT_NO_COLOR" = 1 ] || [ -n "${NO_COLOR:-}" ] || [ "${TERM:-}" = dumb ]; then
        return 0
    fi
    if [ -t 1 ]; then
        S_RESET="${ESC}[0m" S_BOLD="${ESC}[1m" S_DIM="${ESC}[2m" S_ACCENT="${ESC}[36m"
        S_OK="${ESC}[32m" S_WARN="${ESC}[33m" S_ERR="${ESC}[31m"
    fi
    if [ -t 2 ]; then
        E_RESET="${ESC}[0m" E_ERR="${ESC}[1;31m"
    fi
}

detect_utf8() {
    du_locale=${LC_ALL:-${LC_CTYPE:-${LANG:-}}}
    case $du_locale in
        (*UTF-8* | *utf-8* | *UTF8* | *utf8*) SPINNER_FRAMES=$SPINNER_FRAMES_UTF8 ;;
        (*) SPINNER_FRAMES=$SPINNER_FRAMES_ASCII ;;
    esac
}

say() {
    printf '%s\n' "$1"
}

note_warn() {
    printf '  %s!%s %s\n' "$S_WARN" "$S_RESET" "$1"
}

clear_spinner_line() {
    if [ "$CAN_ANIMATE" = 1 ]; then
        printf '\r%s' "$CLR_EOL"
    fi
}

printable_text() {
    if PRINTABLE_TEXT=$(printf '%s' "$1" | LC_ALL=C sed -e 's/[[:cntrl:]]/?/g' -e "s/$C1_PATTERN/?/g"); then
        return 0
    fi
    case $1 in
        (*[[:cntrl:]]*) PRINTABLE_TEXT='(the message could not be shown)' ;;
        (*) PRINTABLE_TEXT=$1 ;;
    esac
}

die() {
    clear_spinner_line
    printable_text "$1"
    printf '\n  %serror%s %s\n' "$E_ERR" "$E_RESET" "$PRINTABLE_TEXT" >&2
    shift
    for die_line in "$@"; do
        printable_text "$die_line"
        printf '        %s\n' "$PRINTABLE_TEXT" >&2
    done
    printf '\n' >&2
    exit "$EXIT_FAILURE"
}

usage_error() {
    printf 'error: %s\n\n' "$1" >&2
    usage >&2
    exit "$EXIT_USAGE"
}

on_signal() {
    trap '' INT TERM HUP QUIT
    if [ "$TUI_ACTIVE" = 1 ] || [ "$CAN_ANIMATE" = 1 ]; then
        printf '\r%s\n' "$CLR_EOL"
    fi
    if [ "$INSTALL_STARTED" = 1 ]; then
        printf '  %sInterrupted.%s Folders that were already replaced keep the new version.\n' "$S_WARN" "$S_RESET"
    else
        printf '  %sCancelled.%s Nothing was changed.\n' "$S_WARN" "$S_RESET"
    fi
    exit "$1"
}

cleanup() {
    set +e
    if [ -n "$BG_PID" ]; then
        kill "$BG_PID" 2>/dev/null
        wait "$BG_PID" 2>/dev/null
    fi
    if [ -n "$SWAP_OLD" ]; then
        if [ -e "$SWAP_OLD" ] || [ -L "$SWAP_OLD" ]; then
            if [ ! -e "$SWAP_TARGET" ] && [ ! -L "$SWAP_TARGET" ]; then
                mv "$SWAP_OLD" "$SWAP_TARGET" 2>/dev/null
            else
                rm -rf "$SWAP_OLD"
            fi
        fi
    fi
    if [ -n "$STAGE_PATH" ]; then
        rm -rf "$STAGE_PATH"
    fi
    if [ "$TUI_ACTIVE" = 1 ]; then
        printf '%s' "$S_RESET${ESC}[?7h${ESC}[?25h"
        stty "$TTY_SAVED" <&3 2>/dev/null
        TUI_ACTIVE=0
    fi
    if [ -n "$WORK_DIR" ]; then
        rm -rf "$WORK_DIR"
    fi
}

set_option_value() {
    case $1 in
        (--scope)
            case $2 in
                (project | user) OPT_SCOPE=$2 ;;
                (*) usage_error "--scope must be project or user, not '$2'." ;;
            esac
            ;;
        (--dir)
            case $2 in
                ('') usage_error '--dir needs a folder path.' ;;
                (*"$NL"* | *"$TAB"* | *"$CR"*) usage_error '--dir must not contain tabs or line breaks.' ;;
            esac
            OPT_DIR=$2
            ;;
        (--tools)
            csv_items "$2" '--tools'
            for sov_tool in $CSV_ITEMS; do
                case $sov_tool in
                    (claude | opencode | gemini) ;;
                    (*) usage_error "Unknown tool '$sov_tool'. Use claude, opencode or gemini." ;;
                esac
            done
            list_ordered "$CSV_ITEMS" "$TOOL_ORDER"
            OPT_TOOLS=$LIST_OUT
            ;;
        (--skills)
            csv_items "$2" '--skills'
            OPT_SKILLS=$CSV_ITEMS
            ;;
        (--base-url) OPT_BASE_URL=$2 ;;
    esac
}

csv_items() {
    case $1 in
        (*[!a-z0-9,-]*) usage_error "$2 accepts lowercase names separated by commas, not '$1'." ;;
    esac
    CSV_ITEMS=''
    ci_rest=$1
    while :; do
        ci_item=${ci_rest%%,*}
        if [ -n "$ci_item" ] && ! list_has "$CSV_ITEMS" "$ci_item"; then
            CSV_ITEMS="$CSV_ITEMS $ci_item"
        fi
        if [ "$ci_item" = "$ci_rest" ]; then
            break
        fi
        ci_rest=${ci_rest#*,}
    done
    CSV_ITEMS=${CSV_ITEMS# }
    if [ -z "$CSV_ITEMS" ]; then
        usage_error "$2 needs at least one name."
    fi
}

parse_args() {
    while [ "$#" -gt 0 ]; do
        pa_option=$1
        pa_value=''
        pa_inline=0
        case $pa_option in
            (--*=*)
                pa_value=${pa_option#*=}
                pa_option=${pa_option%%=*}
                pa_inline=1
                ;;
        esac
        case $pa_option in
            (-h | --help | --version | -y | --yes | --force | --uninstall | --list | --no-color)
                if [ "$pa_inline" = 1 ]; then
                    usage_error "$pa_option does not take a value."
                fi
                case $pa_option in
                    (-h | --help) OPT_HELP=1 ;;
                    (--version) OPT_VERSION=1 ;;
                    (-y | --yes) OPT_YES=1 ;;
                    (--force) OPT_FORCE=1 ;;
                    (--uninstall) OPT_UNINSTALL=1 ;;
                    (--list) OPT_LIST=1 ;;
                    (--no-color) OPT_NO_COLOR=1 ;;
                esac
                ;;
            (--scope | --dir | --tools | --skills | --base-url)
                if [ "$pa_inline" = 0 ]; then
                    if [ "$#" -lt 2 ]; then
                        usage_error "$pa_option needs a value."
                    fi
                    pa_value=$2
                    shift
                fi
                set_option_value "$pa_option" "$pa_value"
                ;;
            (*) usage_error "Unknown option '$pa_option'." ;;
        esac
        shift
    done
    if [ "$OPT_LIST" = 1 ] && [ "$OPT_UNINSTALL" = 1 ]; then
        usage_error '--list cannot be combined with --uninstall.'
    fi
    if [ "$OPT_FORCE" = 1 ] && [ "$OPT_UNINSTALL" = 1 ]; then
        usage_error '--force cannot be combined with --uninstall. Uninstall only removes folders this installer created.'
    fi
    if [ -n "$OPT_DIR" ] && [ "$OPT_SCOPE" = user ]; then
        usage_error '--dir applies to --scope project only.'
    fi
}

normalize_base_url() {
    nb_url=$1
    case $nb_url in
        ('' | *[!A-Za-z0-9._~:/%+-]*) usage_error "The base URL '$nb_url' contains characters that are not allowed." ;;
    esac
    while :; do
        case $nb_url in
            (*/) nb_url=${nb_url%/} ;;
            (*) break ;;
        esac
    done
    BASE_URL="$nb_url/"
    case $BASE_URL in
        (https://?*)
            CURL_PROTO='=https'
            return 0
            ;;
        (http://*) ;;
        (*) usage_error 'The base URL must start with https://.' ;;
    esac
    nb_host=${BASE_URL#http://}
    nb_host=${nb_host%%/*}
    case $nb_host in
        (127.0.0.1 | localhost) ;;
        (127.0.0.1:* | localhost:*)
            case ${nb_host#*:} in
                ('' | *[!0-9]*) usage_error "The base URL '$1' has an invalid port." ;;
            esac
            ;;
        (*) usage_error 'The base URL must start with https:// (http:// is allowed only for 127.0.0.1 and localhost).' ;;
    esac
    CURL_PROTO='=https,http'
}

list_has() {
    case " $1 " in
        (*" $2 "*) return 0 ;;
    esac
    return 1
}

list_without() {
    LIST_OUT=''
    for lw_item in $1; do
        if [ "$lw_item" != "$2" ]; then
            LIST_OUT="$LIST_OUT $lw_item"
        fi
    done
    LIST_OUT=${LIST_OUT# }
}

list_toggle() {
    if list_has "$1" "$2"; then
        list_without "$1" "$2"
    else
        LIST_OUT="$1 $2"
        LIST_OUT=${LIST_OUT# }
    fi
}

list_ordered() {
    LIST_OUT=''
    for lo_item in $2; do
        if list_has "$1" "$lo_item"; then
            LIST_OUT="$LIST_OUT $lo_item"
        fi
    done
    LIST_OUT=${LIST_OUT# }
}

list_count() {
    LIST_N=0
    for lc_item in $1; do
        if [ -n "$lc_item" ]; then
            LIST_N=$((LIST_N + 1))
        fi
    done
}

list_at() {
    LIST_ITEM=''
    la_index=0
    for la_item in $1; do
        if [ "$la_index" -eq "$2" ]; then
            LIST_ITEM=$la_item
            return 0
        fi
        la_index=$((la_index + 1))
    done
}

pad() {
    PAD_OUT=$1
    pd_length=${#1}
    while [ "$pd_length" -lt "$2" ]; do
        PAD_OUT="$PAD_OUT "
        pd_length=$((pd_length + 1))
    done
}

shell_quote() {
    case $1 in
        ('' | *[!A-Za-z0-9_./~:%+,=-]*)
            sq_escaped=$(printf '%s' "$1" | sed "s/'/'\\\\''/g")
            QUOTED="'$sq_escaped'"
            ;;
        (*) QUOTED=$1 ;;
    esac
}

display_path() {
    DISPLAY_PATH=$1
    if [ "$1" = "$HOME_REAL" ]; then
        DISPLAY_PATH=$HOME_SYMBOL
        return 0
    fi
    case $1 in
        ("$HOME_REAL"/*) DISPLAY_PATH="$HOME_SYMBOL/${1#"$HOME_REAL"/}" ;;
    esac
}

human_size() {
    if [ "$1" -lt "$BYTES_PER_KB" ]; then
        HUMAN_SIZE="$1 B"
        return 0
    fi
    hs_tenths=$(($1 * 10 / BYTES_PER_KB))
    if [ "$hs_tenths" -lt $((BYTES_PER_KB * 10)) ]; then
        HUMAN_SIZE="$((hs_tenths / 10)).$((hs_tenths % 10)) KB"
        return 0
    fi
    hs_tenths=$((hs_tenths / BYTES_PER_KB))
    HUMAN_SIZE="$((hs_tenths / 10)).$((hs_tenths % 10)) MB"
}

file_size() {
    fs_count=$(wc -c <"$1")
    FILE_SIZE=$((fs_count + 0))
}

is_skill_name() {
    case $1 in
        ('' | *[!a-z0-9-]*) return 1 ;;
    esac
    return 0
}

is_lower_hex() {
    if [ "${#1}" -ne "$2" ]; then
        return 1
    fi
    case $1 in
        (*[!0-9a-f]*) return 1 ;;
    esac
    return 0
}

is_version() {
    case $1 in
        ('' | *[!0-9A-Za-z.+-]*) return 1 ;;
    esac
    printf '%s\n' "$1" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$'
}

has_unsafe_text() {
    case $1 in
        (*[[:cntrl:]]*) return 0 ;;
    esac
    if printf '%s' "$1" | LC_ALL=C grep -q "$C1_PATTERN"; then
        return 0
    fi
    return 1
}

tty_available() {
    (exec 3</dev/tty 4>/dev/tty) 2>/dev/null
}

choose_mode() {
    if [ "$OPT_YES" = 1 ]; then
        MODE='batch'
        return 0
    fi
    if ! tty_available; then
        printf 'error: %s\n\n' 'No terminal is available for the interactive installer. Run it again with --yes and the options you need.' >&2
        usage >&2
        exit "$EXIT_USAGE"
    fi
    if [ "${TERM:-}" = dumb ]; then
        MODE='plain'
    else
        MODE='tui'
    fi
}

tui_open() {
    exec 3</dev/tty
    exec 1>/dev/tty
    TTY_SAVED=$(stty -g <&3 2>/dev/null)
    TUI_ACTIVE=1
    stty -icanon -echo min 1 time 0 <&3 2>/dev/null
    read_terminal_size
    printf '%s' "${ESC}[?25l"
}

read_terminal_size() {
    rts_size=$(stty size <&3 2>/dev/null || :)
    rts_rows=${rts_size%% *}
    rts_columns=${rts_size#* }
    case $rts_rows in
        ('' | 0 | *[!0-9]*) TERM_ROWS=$DEFAULT_ROWS ;;
        (*) TERM_ROWS=$rts_rows ;;
    esac
    case $rts_columns in
        ('' | 0 | *[!0-9]*) TERM_COLUMNS=$DEFAULT_COLUMNS ;;
        (*) TERM_COLUMNS=$rts_columns ;;
    esac
}

read_byte() {
    dd bs=1 count=1 2>/dev/null <&3 >"$KEY_FILE" &
    BG_PID=$!
    wait "$BG_PID" || :
    BG_PID=''
    READ_BYTE=$(od -A n -t x1 <"$KEY_FILE" | tr -d ' \n')
}

read_key() {
    read_byte
    rk_byte=$READ_BYTE
    case $rk_byte in
        ('') KEY=EOF ;;
        (1b) read_escape ;;
        (0d | 0a) KEY=ENTER ;;
        (20) KEY=SPACE ;;
        (6b) KEY=UP ;;
        (6a) KEY=DOWN ;;
        (61 | 41) KEY=ALL ;;
        (71 | 51) KEY=QUIT ;;
        (79 | 59) KEY=YES ;;
        (6e | 4e) KEY=NO ;;
        (*) KEY=OTHER ;;
    esac
}

read_escape() {
    stty min 0 time 1 <&3 2>/dev/null
    read_byte
    re_byte=$READ_BYTE
    case $re_byte in
        ('') KEY=ESC ;;
        (5b) read_csi ;;
        (4f)
            read_byte
            re_final=$READ_BYTE
            case $re_final in
                (41) KEY=UP ;;
                (42) KEY=DOWN ;;
                (*) KEY=OTHER ;;
            esac
            ;;
        (*) KEY=OTHER ;;
    esac
    stty min 1 time 0 <&3 2>/dev/null
}

read_csi() {
    KEY=OTHER
    rc_count=0
    while [ "$rc_count" -lt "$ESCAPE_SEQUENCE_LIMIT" ]; do
        read_byte
        rc_byte=$READ_BYTE
        if [ -z "$rc_byte" ]; then
            return 0
        fi
        rc_value=$((0x$rc_byte))
        if [ "$rc_value" -ge "$FINAL_BYTE_MIN" ] && [ "$rc_value" -le "$FINAL_BYTE_MAX" ]; then
            if [ "$rc_count" -eq 0 ]; then
                case $rc_byte in
                    (41) KEY=UP ;;
                    (42) KEY=DOWN ;;
                esac
            fi
            return 0
        fi
        rc_count=$((rc_count + 1))
    done
}

block_reset() {
    BLOCK=''
    BLOCK_LINES=0
    BLOCK_COMPACT=''
    BLOCK_COMPACT_LINES=0
    if [ "$TUI_ACTIVE" = 1 ]; then
        read_terminal_size
    fi
}

block_line() {
    block_extra "$1"
    BLOCK_COMPACT="$BLOCK_COMPACT$1${ESC}[K$NL"
    BLOCK_COMPACT_LINES=$((BLOCK_COMPACT_LINES + 1))
}

block_extra() {
    BLOCK="$BLOCK$1${ESC}[K$NL"
    BLOCK_LINES=$((BLOCK_LINES + 1))
}

block_flush() {
    bf_text=$BLOCK
    bf_lines=$BLOCK_LINES
    if [ "$bf_lines" -ge "$TERM_ROWS" ]; then
        bf_text=$BLOCK_COMPACT
        bf_lines=$BLOCK_COMPACT_LINES
    fi
    bf_up=''
    if [ "$DRAWN_LINES" -gt 0 ] && [ "$DRAWN_LINES" -lt "$TERM_ROWS" ]; then
        bf_up="${ESC}[${DRAWN_LINES}A"
    fi
    bf_wrap="${ESC}[?7l"
    if [ "${1:-}" = wrap ]; then
        bf_wrap=''
    fi
    printf '%s' "$bf_wrap$bf_up$CR$bf_text${ESC}[J${ESC}[?7h"
    DRAWN_LINES=$bf_lines
}

block_commit() {
    DRAWN_LINES=0
}

key_hint() {
    kh_text="$1   $2"
    block_extra ''
    if [ $((HINT_INDENT + ${#kh_text})) -lt "$TERM_COLUMNS" ]; then
        block_line "  ${S_DIM}$kh_text${S_RESET}"
        return 0
    fi
    block_line "  ${S_DIM}$1${S_RESET}"
    block_line "  ${S_DIM}$2${S_RESET}"
}

step_heading() {
    block_line "  ${S_ACCENT}Step $1 of $2${S_RESET}  ${S_BOLD}$3${S_RESET}"
    block_extra "  $4"
    block_extra ''
}

answer_line() {
    pad "$1" "$ANSWER_LABEL_WIDTH"
    al_note=''
    if [ -n "$4" ]; then
        al_note="  ${S_DIM}($4)${S_RESET}"
    fi
    al_detail=''
    if [ -n "$3" ]; then
        al_detail="  ${S_DIM}$3${S_RESET}"
    fi
    ANSWER_TEXT="  ${S_OK}+${S_RESET} ${S_BOLD}$PAD_OUT${S_RESET} $2$al_detail$al_note"
}

print_answer() {
    answer_line "$1" "$2" "$3" "$4"
    if [ "$MODE" = tui ]; then
        block_reset
        block_line "$ANSWER_TEXT"
        block_flush wrap
        block_commit
    else
        say "$ANSWER_TEXT"
    fi
}

tui_cancel() {
    block_reset
    block_line "  ${S_WARN}Cancelled.${S_RESET} Nothing was changed."
    block_flush
    block_commit
    exit "$EXIT_CANCELLED"
}

run_step() {
    rs_label=$1
    shift
    RUN_LOG="$WORK_DIR/step.log"
    rs_status=0
    if [ "$CAN_ANIMATE" != 1 ]; then
        "$@" >"$RUN_LOG" 2>&1 </dev/null || rs_status=$?
        return "$rs_status"
    fi
    "$@" >"$RUN_LOG" 2>&1 </dev/null &
    BG_PID=$!
    while kill -0 "$BG_PID" 2>/dev/null; do
        for rs_frame in $SPINNER_FRAMES; do
            printf '\r%s%s  %s%s%s %s%s' "$CLR_EOL" "${ESC}[?7l" "$S_ACCENT" "$rs_frame" "$S_RESET" "$rs_label" "${ESC}[?7h"
            sleep "$SPINNER_DELAY" 2>/dev/null || sleep 1
            if ! kill -0 "$BG_PID" 2>/dev/null; then
                break
            fi
        done
    done
    wait "$BG_PID" || rs_status=$?
    BG_PID=''
    clear_spinner_line
    return "$rs_status"
}

log_tail() {
    LOG_TAIL=''
    if [ -s "$RUN_LOG" ]; then
        LOG_TAIL=$(tail -n "$LOG_TAIL_LINES" "$RUN_LOG")
    fi
}

step_done() {
    say "  ${S_OK}+${S_RESET} $1"
}

pick_downloader() {
    if command -v curl >/dev/null 2>&1; then
        DOWNLOADER=curl
    elif command -v wget >/dev/null 2>&1; then
        DOWNLOADER=wget
    else
        die 'curl or wget is required to download the skills.' 'Install curl with your package manager, then run the installer again.'
    fi
}

pick_install_tools() {
    if command -v sha256sum >/dev/null 2>&1; then
        SHA_TOOL=sha256sum
    elif command -v shasum >/dev/null 2>&1; then
        SHA_TOOL=shasum
    elif command -v openssl >/dev/null 2>&1; then
        SHA_TOOL=openssl
    else
        die 'A SHA-256 tool is required to verify the download.' 'Install sha256sum (coreutils), shasum (perl) or openssl, then run the installer again.'
    fi
    UNZIP_TOOLS=''
    if command -v unzip >/dev/null 2>&1; then
        UNZIP_TOOLS='unzip'
    fi
    if command -v bsdtar >/dev/null 2>&1; then
        UNZIP_TOOLS="$UNZIP_TOOLS bsdtar"
    elif command -v tar >/dev/null 2>&1 && tar --version 2>/dev/null </dev/null | grep -q bsdtar; then
        UNZIP_TOOLS="$UNZIP_TOOLS tar"
    fi
    if command -v python3 >/dev/null 2>&1; then
        UNZIP_TOOLS="$UNZIP_TOOLS python3"
    fi
    UNZIP_TOOLS=${UNZIP_TOOLS# }
    if [ -z "$UNZIP_TOOLS" ]; then
        die 'unzip is required to unpack the skills.' 'Install unzip (or bsdtar or python3) with your package manager, then run the installer again.'
    fi
}

download() {
    if [ "$DOWNLOADER" = curl ]; then
        run_step "$1" curl -fsSL --proto "$CURL_PROTO" --proto-redir "$CURL_PROTO" \
            --connect-timeout "$CURL_CONNECT_TIMEOUT" --max-time "$CURL_MAX_TIME" --retry "$CURL_RETRY" \
            -o "$3" "$2"
    else
        run_step "$1" wget -q -O "$3" "$2"
    fi
}

download_or_die() {
    if ! download "$1" "$2" "$3"; then
        log_tail
        die "Could not download $2" "$LOG_TAIL" 'Check your connection and the address, then try again.'
    fi
}

manifest_fail() {
    die "The skills manifest is not valid: $1" "Source: $BASE_URL$MANIFEST_FILE"
}

parse_skill_line() {
    ps_name=${1%%"$TAB"*}
    ps_rest=${1#*"$TAB"}
    ps_title=${ps_rest%%"$TAB"*}
    ps_summary=${ps_rest#*"$TAB"}
    if [ "$ps_name" = "$1" ] || [ "$ps_title" = "$ps_rest" ]; then
        manifest_fail 'a skill line does not have three tab-separated fields.'
    fi
    if ! is_skill_name "$ps_name"; then
        manifest_fail 'a skill name has characters other than a-z, 0-9 and -.'
    fi
    case $ps_summary in
        (*"$TAB"*) manifest_fail "skill '$ps_name' has more than three fields." ;;
    esac
    if [ -z "$ps_title" ] || [ -z "$ps_summary" ]; then
        manifest_fail "skill '$ps_name' has an empty title or summary."
    fi
    if has_unsafe_text "$ps_title" || has_unsafe_text "$ps_summary"; then
        manifest_fail "skill '$ps_name' has control characters."
    fi
    if list_has "$M_SKILLS" "$ps_name"; then
        manifest_fail "skill '$ps_name' is listed twice."
    fi
    M_SKILLS="$M_SKILLS $ps_name"
    M_SKILLS=${M_SKILLS# }
    printf '%s\t%s\t%s\n' "$ps_name" "$ps_title" "$ps_summary" >>"$SKILLS_TSV"
    if [ "${#ps_title}" -gt "$TITLE_WIDTH" ]; then
        TITLE_WIDTH=${#ps_title}
    fi
}

load_manifest() {
    lm_file="$WORK_DIR/$MANIFEST_FILE"
    download_or_die 'Fetching the skills manifest' "$BASE_URL$MANIFEST_FILE" "$lm_file"
    file_size "$lm_file"
    if [ "$FILE_SIZE" -gt "$MANIFEST_MAX_BYTES" ]; then
        manifest_fail "it is larger than $MANIFEST_MAX_BYTES bytes."
    fi
    lm_format='' lm_name=''
    M_VERSION='' M_COMMIT='' M_ZIP='' M_SHA256='' M_BYTES='' M_SKILLS=''
    : >"$SKILLS_TSV"
    while IFS= read -r lm_line || [ -n "$lm_line" ]; do
        if [ -z "$lm_line" ]; then
            continue
        fi
        lm_key=${lm_line%%=*}
        lm_value=${lm_line#*=}
        if [ "$lm_key" = "$lm_line" ]; then
            manifest_fail 'a line has no key.'
        fi
        if [ "$lm_key" = skill ]; then
            parse_skill_line "$lm_value"
            continue
        fi
        if has_unsafe_text "$lm_value"; then
            manifest_fail "the value of '$lm_key' has control characters."
        fi
        case $lm_key in
            (format) lm_format=$lm_value ;;
            (name) lm_name=$lm_value ;;
            (version) M_VERSION=$lm_value ;;
            (commit) M_COMMIT=$lm_value ;;
            (zip) M_ZIP=$lm_value ;;
            (sha256) M_SHA256=$lm_value ;;
            (bytes) M_BYTES=$lm_value ;;
        esac
    done <"$lm_file"
    if [ "$lm_format" != "$MANIFEST_FORMAT" ]; then
        manifest_fail "format '$lm_format' is not supported. This installer reads format $MANIFEST_FORMAT."
    fi
    if [ "$lm_name" != "$BUNDLE_NAME" ]; then
        manifest_fail "name '$lm_name' is not $BUNDLE_NAME."
    fi
    if ! is_version "$M_VERSION"; then
        manifest_fail "version '$M_VERSION' is not a version number."
    fi
    if [ "$M_COMMIT" != unknown ] && ! is_lower_hex "$M_COMMIT" "$COMMIT_LENGTH"; then
        manifest_fail 'commit is not a 40-character commit id.'
    fi
    case $M_ZIP in
        (.* | *[!A-Za-z0-9._-]*) manifest_fail "zip file name '$M_ZIP' is not allowed." ;;
        (?*.zip) ;;
        (*) manifest_fail "zip file name '$M_ZIP' does not end in .zip." ;;
    esac
    if ! is_lower_hex "$M_SHA256" "$SHA256_LENGTH"; then
        manifest_fail 'sha256 is not 64 lowercase hex digits.'
    fi
    case $M_BYTES in
        ('' | *[!0-9]*) manifest_fail 'bytes is not a number.' ;;
    esac
    if [ "${#M_BYTES}" -gt "$MAX_BYTES_DIGITS" ]; then
        manifest_fail 'bytes is too large.'
    fi
    if [ -z "$M_SKILLS" ]; then
        manifest_fail 'it lists no skills.'
    fi
    M_COMMIT_SHORT=$(printf '%.7s' "$M_COMMIT")
}

skill_info() {
    SKILL_TITLE=$1
    while IFS="$TAB" read -r si_name si_rest; do
        if [ "$si_name" = "$1" ]; then
            SKILL_TITLE=${si_rest%%"$TAB"*}
            return 0
        fi
    done <"$SKILLS_TSV"
}

tool_label() {
    case $1 in
        (claude) TOOL_LABEL='Claude Code' ;;
        (opencode) TOOL_LABEL='OpenCode' ;;
        (gemini) TOOL_LABEL='Gemini CLI' ;;
    esac
}

tool_detected() {
    case $1 in
        (claude) td_command=claude td_dir="$HOME/.claude" ;;
        (opencode) td_command=opencode td_dir="$HOME/.config/opencode" ;;
        (*) td_command=gemini td_dir="$HOME/.gemini" ;;
    esac
    if command -v "$td_command" >/dev/null 2>&1; then
        return 0
    fi
    if [ -d "$td_dir" ]; then
        return 0
    fi
    return 1
}

detect_tools() {
    DETECTED_TOOLS=''
    for dt_tool in $TOOL_ORDER; do
        if tool_detected "$dt_tool"; then
            DETECTED_TOOLS="$DETECTED_TOOLS $dt_tool"
        fi
    done
    DETECTED_TOOLS=${DETECTED_TOOLS# }
}

join_tools() {
    JOINED=''
    for jt_tool in $1; do
        tool_label "$jt_tool"
        JOINED="$JOINED, $TOOL_LABEL"
    done
    JOINED=${JOINED#, }
}

join_skills() {
    JOINED=''
    for js_skill in $1; do
        skill_info "$js_skill"
        JOINED="$JOINED, $SKILL_TITLE"
    done
    JOINED=${JOINED#, }
}

resolve_locations() {
    if [ -z "${HOME:-}" ]; then
        die 'HOME is not set, so the user folder is unknown.'
    fi
    HOME_REAL=$(CDPATH='' cd -- "$HOME" 2>/dev/null && pwd -P) || HOME_REAL=$HOME
    rloc_dir=${OPT_DIR:-.}
    if ! PROJECT_DIR=$(CDPATH='' cd -- "$rloc_dir" 2>/dev/null && pwd -P); then
        die "The folder '$rloc_dir' does not exist."
    fi
    case $PROJECT_DIR in
        (*"$NL"* | *"$TAB"*) die 'The project folder path contains tabs or line breaks, which this installer does not support.' ;;
    esac
    PROJECT_IS_HOME=0
    if [ "$PROJECT_DIR" = "$HOME_REAL" ]; then
        PROJECT_IS_HOME=1
    fi
    CURRENT_DIR=$(pwd -P)
}

scope_root() {
    if [ "$SCOPE" = user ]; then
        SCOPE_ROOT=$HOME_REAL
        OPENCODE_DIR="$HOME_REAL/.config/opencode/skills"
    else
        SCOPE_ROOT=$PROJECT_DIR
        OPENCODE_DIR="$PROJECT_DIR/.opencode/skills"
    fi
}

physical_key() {
    PHYSICAL_KEY=$1
    if [ -d "$1" ]; then
        PHYSICAL_KEY=$(CDPATH='' cd -- "$1" 2>/dev/null && pwd -P) || PHYSICAL_KEY=$1
    fi
}

base_get() {
    case $1 in
        (1) BASE_PATH=$BASE_1 BASE_KEY=$BASE_KEY_1 BASE_LABEL=$BASE_LABEL_1 ;;
        (2) BASE_PATH=$BASE_2 BASE_KEY=$BASE_KEY_2 BASE_LABEL=$BASE_LABEL_2 ;;
        (*) BASE_PATH=$BASE_3 BASE_KEY=$BASE_KEY_3 BASE_LABEL=$BASE_LABEL_3 ;;
    esac
}

base_set_label() {
    case $1 in
        (1) BASE_LABEL_1=$2 ;;
        (2) BASE_LABEL_2=$2 ;;
        (*) BASE_LABEL_3=$2 ;;
    esac
}

add_base() {
    physical_key "$1"
    ab_index=1
    while [ "$ab_index" -le "$BASE_COUNT" ]; do
        base_get "$ab_index"
        if [ "$BASE_KEY" = "$PHYSICAL_KEY" ]; then
            base_set_label "$ab_index" "$BASE_LABEL, $2"
            return 0
        fi
        ab_index=$((ab_index + 1))
    done
    BASE_COUNT=$((BASE_COUNT + 1))
    case $BASE_COUNT in
        (1) BASE_1=$1 BASE_KEY_1=$PHYSICAL_KEY BASE_LABEL_1=$2 ;;
        (2) BASE_2=$1 BASE_KEY_2=$PHYSICAL_KEY BASE_LABEL_2=$2 ;;
        (*) BASE_3=$1 BASE_KEY_3=$PHYSICAL_KEY BASE_LABEL_3=$2 ;;
    esac
}

compute_bases() {
    BASE_COUNT=0
    scope_root
    cb_claude='Claude Code'
    cb_gemini='Gemini CLI'
    cb_opencode_alone=0
    if list_has "$SEL_TOOLS" opencode; then
        if [ "$1" = uninstall ]; then
            cb_opencode_alone=1
        elif list_has "$SEL_TOOLS" claude; then
            cb_claude='Claude Code, OpenCode'
        elif list_has "$SEL_TOOLS" gemini; then
            cb_gemini='Gemini CLI, OpenCode'
        else
            cb_opencode_alone=1
        fi
    fi
    if list_has "$SEL_TOOLS" claude; then
        add_base "$SCOPE_ROOT/.claude/skills" "$cb_claude"
    fi
    if list_has "$SEL_TOOLS" gemini; then
        add_base "$SCOPE_ROOT/.agents/skills" "$cb_gemini"
    fi
    if [ "$cb_opencode_alone" = 1 ]; then
        add_base "$OPENCODE_DIR" 'OpenCode'
    fi
}

relative_path() {
    scope_root
    if [ "$SCOPE" = project ]; then
        DISPLAY_PATH=${1#"$SCOPE_ROOT"/}
    else
        display_path "$1"
    fi
}

tool_path_text() {
    scope_root
    case $1 in
        (claude) relative_path "$SCOPE_ROOT/.claude/skills" ;;
        (gemini) relative_path "$SCOPE_ROOT/.agents/skills" ;;
        (*)
            if list_has "$2" claude; then
                relative_path "$SCOPE_ROOT/.claude/skills"
                DISPLAY_PATH="reads $DISPLAY_PATH"
            elif list_has "$2" gemini; then
                relative_path "$SCOPE_ROOT/.agents/skills"
                DISPLAY_PATH="reads $DISPLAY_PATH"
            else
                relative_path "$OPENCODE_DIR"
            fi
            ;;
    esac
}

opencode_project_warning() {
    if [ "$SCOPE" = project ] && list_has "$1" opencode && [ -n "${OPENCODE_DISABLE_PROJECT_CONFIG:-}" ]; then
        return 0
    fi
    return 1
}

marker_read() {
    mr_file="$1/$MARKER_FILE"
    MK_VERSION=''
    if [ -L "$1" ] || [ ! -d "$1" ] || [ -L "$mr_file" ] || [ ! -f "$mr_file" ]; then
        return 1
    fi
    mr_name='' mr_version='' mr_source=''
    while IFS= read -r mr_line || [ -n "$mr_line" ]; do
        case $mr_line in
            (name=*) mr_name=${mr_line#name=} ;;
            (version=*) mr_version=${mr_line#version=} ;;
            (source=*) mr_source=${mr_line#source=} ;;
        esac
    done <"$mr_file"
    if [ "$mr_source" != "$MARKER_SOURCE" ] || [ "$mr_name" != "$2" ]; then
        return 1
    fi
    if is_version "$mr_version"; then
        MK_VERSION=$mr_version
    else
        MK_VERSION=unknown
    fi
    return 0
}

plan_action() {
    PLAN_OLD=''
    if [ ! -e "$1" ] && [ ! -L "$1" ]; then
        PLAN_ACTION=install
        return 0
    fi
    if marker_read "$1" "$2"; then
        PLAN_OLD=$MK_VERSION
        if [ "$MK_VERSION" = "$M_VERSION" ]; then
            PLAN_ACTION=reinstall
        else
            PLAN_ACTION=update
        fi
        return 0
    fi
    if [ "$OPT_FORCE" = 1 ]; then
        PLAN_ACTION=replace
    else
        PLAN_ACTION=skip
    fi
}

build_install_plan() {
    : >"$PLAN_FILE"
    N_ACTIVE=0
    N_SKIP=0
    bip_index=1
    while [ "$bip_index" -le "$BASE_COUNT" ]; do
        base_get "$bip_index"
        for bip_skill in $SEL_SKILLS; do
            plan_action "$BASE_PATH/$bip_skill" "$bip_skill"
            printf '%s\t%s\t%s\t%s\n' "$PLAN_ACTION" "$bip_index" "$bip_skill" "$PLAN_OLD" >>"$PLAN_FILE"
            if [ "$PLAN_ACTION" = skip ]; then
                N_SKIP=$((N_SKIP + 1))
            else
                N_ACTIVE=$((N_ACTIVE + 1))
            fi
        done
        bip_index=$((bip_index + 1))
    done
}

uninstall_candidate() {
    if marker_read "$1" "$2"; then
        printf 'remove\t%s\t%s\t%s\n' "$3" "$2" "$MK_VERSION" >>"$PLAN_FILE"
        N_ACTIVE=$((N_ACTIVE + 1))
    elif [ -e "$1" ] || [ -L "$1" ]; then
        printf 'keep\t%s\t%s\t\n' "$3" "$2" >>"$PLAN_FILE"
        N_SKIP=$((N_SKIP + 1))
    fi
}

build_uninstall_plan() {
    : >"$PLAN_FILE"
    N_ACTIVE=0
    N_SKIP=0
    bup_index=1
    while [ "$bup_index" -le "$BASE_COUNT" ]; do
        base_get "$bup_index"
        if [ -n "$OPT_SKILLS" ]; then
            for bup_skill in $OPT_SKILLS; do
                uninstall_candidate "$BASE_PATH/$bup_skill" "$bup_skill" "$bup_index"
            done
        elif [ -d "$BASE_PATH" ]; then
            for bup_dir in "$BASE_PATH"/*; do
                bup_skill=${bup_dir##*/}
                if is_skill_name "$bup_skill" && marker_read "$bup_dir" "$bup_skill"; then
                    uninstall_candidate "$bup_dir" "$bup_skill" "$bup_index"
                fi
            done
        fi
        bup_index=$((bup_index + 1))
    done
}

action_style() {
    case $1 in
        (install) as_word='install' as_color=$S_OK ;;
        (installed) as_word='installed' as_color=$S_OK ;;
        (update) as_word='update' as_color=$S_ACCENT ;;
        (updated) as_word='updated' as_color=$S_ACCENT ;;
        (reinstall) as_word='reinstall' as_color=$S_ACCENT ;;
        (reinstalled) as_word='reinstalled' as_color=$S_ACCENT ;;
        (replace) as_word='replace' as_color=$S_WARN ;;
        (replaced) as_word='replaced' as_color=$S_WARN ;;
        (skip) as_word='skip' as_color=$S_WARN ;;
        (skipped) as_word='skipped' as_color=$S_WARN ;;
        (remove) as_word='remove' as_color=$S_ERR ;;
        (removed) as_word='removed' as_color=$S_ERR ;;
        (keep) as_word='keep' as_color=$S_DIM ;;
        (*) as_word='kept' as_color=$S_DIM ;;
    esac
    pad "$as_word" "$ACTION_WIDTH"
    ACTION_TEXT="$as_color$PAD_OUT$S_RESET"
}

action_detail() {
    case $1 in
        (update | updated) ACTION_DETAIL="$2 -> $M_VERSION" ;;
        (reinstall | reinstalled) ACTION_DETAIL="same version $2" ;;
        (replace) ACTION_DETAIL='existing folder, replaced because of --force' ;;
        (replaced) ACTION_DETAIL='existing folder replaced (--force)' ;;
        (skip | skipped) ACTION_DETAIL='folder exists and was not created by this installer' ;;
        (remove | removed) ACTION_DETAIL="version $2" ;;
        (keep | kept) ACTION_DETAIL='not created by this installer' ;;
        (*) ACTION_DETAIL='' ;;
    esac
}

print_action_file() {
    paf_index=1
    while [ "$paf_index" -le "$BASE_COUNT" ]; do
        base_get "$paf_index"
        display_path "$BASE_PATH"
        paf_printed=0
        while IFS="$TAB" read -r paf_action paf_base paf_skill paf_old; do
            if [ "$paf_base" != "$paf_index" ]; then
                continue
            fi
            if [ "$paf_printed" = 0 ]; then
                say "  ${S_BOLD}$DISPLAY_PATH${S_RESET}  ${S_DIM}$BASE_LABEL${S_RESET}"
                paf_printed=1
            fi
            action_style "$paf_action"
            action_detail "$paf_action" "$paf_old"
            paf_line="    $ACTION_TEXT$paf_skill"
            if [ -n "$ACTION_DETAIL" ]; then
                pad "$paf_skill" "$PAF_NAME_WIDTH"
                paf_line="    $ACTION_TEXT$PAD_OUT  ${S_DIM}$ACTION_DETAIL${S_RESET}"
            fi
            say "$paf_line"
        done <"$1"
        paf_index=$((paf_index + 1))
    done
}

name_width() {
    PAF_NAME_WIDTH=0
    for nw_name in $1; do
        if [ "${#nw_name}" -gt "$PAF_NAME_WIDTH" ]; then
            PAF_NAME_WIDTH=${#nw_name}
        fi
    done
}

print_header() {
    say ''
    if [ "$1" = install ]; then
        say "  ${S_BOLD}${S_ACCENT}$PRODUCT_TITLE${S_RESET} ${S_BOLD}$M_VERSION${S_RESET}"
        say "  $PRODUCT_TAGLINE"
        say "  ${S_DIM}commit $M_COMMIT_SHORT  from $BASE_URL${S_RESET}"
    else
        say "  ${S_BOLD}${S_ACCENT}$PRODUCT_TITLE${S_RESET} ${S_BOLD}uninstall${S_RESET}"
        say "  Removes the skill folders that this installer created."
    fi
    say ''
}

scope_answer() {
    if [ "$SCOPE" = user ]; then
        display_path "$HOME_REAL"
        print_answer 'Scope' 'Your user account' "$DISPLAY_PATH" "$1"
    else
        display_path "$PROJECT_DIR"
        print_answer 'Scope' 'This project' "$DISPLAY_PATH" "$1"
    fi
}

scope_row() {
    pad "$3" "$SCOPE_LABEL_WIDTH"
    if [ "$1" -eq "$2" ]; then
        block_line "  ${S_ACCENT}${S_BOLD}>${S_RESET} ${S_BOLD}$PAD_OUT${S_RESET} ${S_DIM}$4${S_RESET}"
    else
        block_line "    $PAD_OUT ${S_DIM}$4${S_RESET}"
    fi
}

tui_step_scope() {
    if [ -n "$OPT_SCOPE" ]; then
        SCOPE=$OPT_SCOPE
        scope_answer 'from --scope'
        return 0
    fi
    tss_index=0
    while :; do
        block_reset
        step_heading "$1" "$2" 'Scope' "$3"
        display_path "$PROJECT_DIR"
        scope_row 0 "$tss_index" 'This project' "$DISPLAY_PATH"
        scope_row 1 "$tss_index" 'Your user account' '~  (every project on this machine)'
        if [ "$tss_index" -eq 0 ] && [ "$PROJECT_IS_HOME" = 1 ]; then
            block_extra ''
            block_line "  ${S_WARN}!${S_RESET} This project folder is your home folder, so it shares the user skill folders."
        fi
        key_hint 'up/down move' 'enter select   q quit'
        block_flush
        read_key
        case $KEY in
            (UP | DOWN) tss_index=$((1 - tss_index)) ;;
            (ENTER) break ;;
            (QUIT | ESC | EOF) tui_cancel ;;
        esac
    done
    if [ "$tss_index" -eq 0 ]; then
        SCOPE=project
    else
        SCOPE=user
    fi
    scope_answer ''
}

check_row() {
    if [ "$1" -eq "$MS_INDEX" ]; then
        cr_pointer="${S_ACCENT}${S_BOLD}>${S_RESET}"
        cr_label="${S_BOLD}$3${S_RESET}"
    else
        cr_pointer=' '
        cr_label=$3
    fi
    if list_has "$MS_SELECTED" "$2"; then
        cr_box="${S_OK}[x]${S_RESET}"
    else
        cr_box="${S_DIM}[ ]${S_RESET}"
    fi
    block_line "  $cr_pointer $cr_box $cr_label $4"
}

multi_select() {
    list_count "$MS_ITEMS"
    ms_total=$LIST_N
    MS_INDEX=0
    MS_ERROR=0
    while :; do
        "$MS_RENDER"
        read_key
        MS_ERROR=0
        case $KEY in
            (UP)
                if [ "$MS_INDEX" -eq 0 ]; then
                    MS_INDEX=$((ms_total - 1))
                else
                    MS_INDEX=$((MS_INDEX - 1))
                fi
                ;;
            (DOWN) MS_INDEX=$(((MS_INDEX + 1) % ms_total)) ;;
            (SPACE)
                list_at "$MS_ITEMS" "$MS_INDEX"
                list_toggle "$MS_SELECTED" "$LIST_ITEM"
                MS_SELECTED=$LIST_OUT
                ;;
            (ALL)
                list_count "$MS_SELECTED"
                if [ "$LIST_N" -eq "$ms_total" ]; then
                    MS_SELECTED=''
                else
                    MS_SELECTED=$MS_ITEMS
                fi
                ;;
            (ENTER)
                if [ -n "$MS_SELECTED" ]; then
                    break
                fi
                MS_ERROR=1
                ;;
            (QUIT | ESC | EOF) tui_cancel ;;
        esac
    done
    list_ordered "$MS_SELECTED" "$MS_ITEMS"
    MS_SELECTED=$LIST_OUT
}

render_tools() {
    block_reset
    step_heading "$MS_STEP" "$MS_TOTAL" 'Tools' 'Which tools should load the skills?'
    rt_index=0
    for rt_tool in $TOOL_ORDER; do
        tool_label "$rt_tool"
        pad "$TOOL_LABEL" "$TOOL_LABEL_WIDTH"
        rt_label=$PAD_OUT
        if list_has "$DETECTED_TOOLS" "$rt_tool"; then
            pad 'detected' "$DETECTION_WIDTH"
        else
            pad 'not found' "$DETECTION_WIDTH"
        fi
        rt_detection=$PAD_OUT
        tool_path_text "$rt_tool" "$MS_SELECTED"
        if list_has "$MS_SELECTED" "$rt_tool"; then
            rt_detail="${S_DIM}$rt_detection${S_RESET}$DISPLAY_PATH"
        else
            rt_detail="${S_DIM}$rt_detection$DISPLAY_PATH${S_RESET}"
        fi
        check_row "$rt_index" "$rt_tool" "$rt_label" "$rt_detail"
        rt_index=$((rt_index + 1))
    done
    if opencode_project_warning "$MS_SELECTED"; then
        block_extra ''
        block_line "  ${S_WARN}!${S_RESET} OPENCODE_DISABLE_PROJECT_CONFIG is set, so OpenCode skips project skills."
        block_extra "    Choose the user scope, or unset the variable before starting OpenCode."
    fi
    if [ "$SCOPE" = project ] && list_has "$MS_SELECTED" gemini; then
        block_extra ''
        block_extra "  ${S_DIM}Gemini CLI reads project skills only in trusted folders when folder trust is on.${S_RESET}"
    fi
    if [ "$MS_ERROR" = 1 ]; then
        block_extra ''
        block_line "  ${S_WARN}!${S_RESET} Select at least one tool. Press space to select."
    fi
    key_hint 'up/down move   space select   a all' 'enter confirm   q quit'
    block_flush
}

tui_step_tools() {
    if [ -n "$OPT_TOOLS" ]; then
        SEL_TOOLS=$OPT_TOOLS
        join_tools "$SEL_TOOLS"
        print_answer 'Tools' "$JOINED" '' 'from --tools'
        return 0
    fi
    MS_ITEMS=$TOOL_ORDER
    MS_SELECTED=${DETECTED_TOOLS:-claude}
    MS_RENDER=render_tools
    MS_STEP=$1
    MS_TOTAL=$2
    multi_select
    SEL_TOOLS=$MS_SELECTED
    join_tools "$SEL_TOOLS"
    print_answer 'Tools' "$JOINED" '' ''
}

render_skills() {
    block_reset
    step_heading "$MS_STEP" "$MS_TOTAL" 'Skills' 'Which skills should be installed?'
    rsk_index=0
    rsk_focus_summary=''
    rsk_title_width=$((TITLE_WIDTH + 2))
    while IFS="$TAB" read -r rsk_name rsk_title rsk_summary; do
        pad "$rsk_title" "$rsk_title_width"
        check_row "$rsk_index" "$rsk_name" "$PAD_OUT" "${S_DIM}$rsk_name${S_RESET}"
        if [ "$rsk_index" -eq "$MS_INDEX" ]; then
            rsk_focus_summary=$rsk_summary
        fi
        rsk_index=$((rsk_index + 1))
    done <"$SKILLS_TSV"
    block_extra ''
    rsk_width=$((TERM_COLUMNS - WRAP_MARGIN))
    if [ "$rsk_width" -lt "$MIN_WRAP_WIDTH" ]; then
        rsk_width=$MIN_WRAP_WIDTH
    fi
    while IFS= read -r rsk_wrapped; do
        block_extra "    $rsk_wrapped"
    done <<EOF
$(printf '%s\n' "$rsk_focus_summary" | fold -s -w "$rsk_width")
EOF
    if [ "$MS_ERROR" = 1 ]; then
        block_extra ''
        block_line "  ${S_WARN}!${S_RESET} Select at least one skill. Press space to select."
    fi
    key_hint 'up/down move   space select   a all' 'enter confirm   q quit'
    block_flush
}

tui_step_skills() {
    if [ -n "$OPT_SKILLS" ]; then
        SEL_SKILLS=$OPT_SKILLS
        join_skills "$SEL_SKILLS"
        print_answer 'Skills' "$JOINED" '' 'from --skills'
        return 0
    fi
    MS_ITEMS=$M_SKILLS
    MS_SELECTED=$M_SKILLS
    MS_RENDER=render_skills
    MS_STEP=$1
    MS_TOTAL=$2
    multi_select
    SEL_SKILLS=$MS_SELECTED
    join_skills "$SEL_SKILLS"
    print_answer 'Skills' "$JOINED" '' ''
}

tui_confirm() {
    tc_answer=$2
    while :; do
        block_reset
        if [ "$tc_answer" = yes ]; then
            block_line "  ${S_BOLD}$1${S_RESET} ${S_DIM}[Y/n]${S_RESET}"
        else
            block_line "  ${S_BOLD}$1${S_RESET} ${S_DIM}[y/N]${S_RESET}"
        fi
        key_hint 'y yes   n no' 'enter default   q quit'
        block_flush
        read_key
        case $KEY in
            (YES)
                tc_answer=yes
                break
                ;;
            (ENTER) break ;;
            (NO | QUIT | ESC | EOF)
                tc_answer=no
                break
                ;;
        esac
    done
    block_reset
    block_line "  ${S_BOLD}$1${S_RESET} $tc_answer"
    block_flush
    block_commit
    if [ "$tc_answer" != yes ]; then
        say ''
        say "  ${S_WARN}Cancelled.${S_RESET} Nothing was changed."
        exit "$EXIT_CANCELLED"
    fi
}

plain_confirm() {
    if [ "$2" = yes ]; then
        printf '  %s [Y/n] ' "$1"
    else
        printf '  %s [y/N] ' "$1"
    fi
    pc_reply=''
    IFS= read -r pc_reply </dev/tty || pc_reply=n
    case $pc_reply in
        ('') pc_reply=$2 ;;
        (y | Y | yes | YES | Yes) pc_reply=yes ;;
        (*) pc_reply=no ;;
    esac
    if [ "$pc_reply" != yes ]; then
        say "  Cancelled. Nothing was changed."
        exit "$EXIT_CANCELLED"
    fi
}

confirm() {
    case $MODE in
        (tui) tui_confirm "$1" "$2" ;;
        (plain) plain_confirm "$1" "$2" ;;
    esac
}

plural() {
    if [ "$1" -eq 1 ]; then
        PLURAL="$1 $2"
    else
        PLURAL="$1 $3"
    fi
}

print_review() {
    if [ "$MODE" = tui ]; then
        say "  ${S_ACCENT}Step $1 of $2${S_RESET}  ${S_BOLD}Review${S_RESET}"
        say ''
    fi
    name_width "$3"
    print_action_file "$PLAN_FILE"
    say ''
}

select_without_tui() {
    SCOPE=${OPT_SCOPE:-project}
    if [ -n "$OPT_TOOLS" ]; then
        SEL_TOOLS=$OPT_TOOLS
        swt_tools_note='from --tools'
    else
        SEL_TOOLS=${DETECTED_TOOLS:-claude}
        swt_tools_note='detected'
        if [ -z "$DETECTED_TOOLS" ]; then
            swt_tools_note='default'
        fi
    fi
    if [ -n "$OPT_SKILLS" ]; then
        SEL_SKILLS=$OPT_SKILLS
        swt_skills_note='from --skills'
    else
        SEL_SKILLS=$M_SKILLS
        swt_skills_note='all'
    fi
    if [ -n "$OPT_SCOPE" ]; then
        scope_answer 'from --scope'
    else
        scope_answer 'default'
    fi
    join_tools "$SEL_TOOLS"
    print_answer 'Tools' "$JOINED" '' "$swt_tools_note"
    join_skills "$SEL_SKILLS"
    print_answer 'Skills' "$JOINED" '' "$swt_skills_note"
}

validate_requested_skills() {
    for vrs_skill in $OPT_SKILLS; do
        if ! list_has "$M_SKILLS" "$vrs_skill"; then
            vrs_available=''
            for vrs_name in $M_SKILLS; do
                vrs_available="$vrs_available, $vrs_name"
            done
            die "Unknown skill '$vrs_skill'." "Available skills: ${vrs_available#, }"
        fi
    done
    list_ordered "$OPT_SKILLS" "$M_SKILLS"
    OPT_SKILLS=$LIST_OUT
}

sha256_of() {
    case $SHA_TOOL in
        (sha256sum)
            so_out=$(sha256sum <"$1")
            SHA256_OUT=${so_out%% *}
            ;;
        (shasum)
            so_out=$(shasum -a 256 <"$1")
            SHA256_OUT=${so_out%% *}
            ;;
        (*)
            so_out=$(openssl dgst -sha256 <"$1")
            SHA256_OUT=${so_out##* }
            ;;
    esac
}

list_zip_entries() {
    case $UNZIP_TOOL in
        (unzip) unzip -Z1 "$1" ;;
        (bsdtar | tar) "$UNZIP_TOOL" -tf "$1" ;;
        (*) python3 -I -c 'import sys, zipfile; print("\n".join(zipfile.ZipFile(sys.argv[1]).namelist()))' "$1" ;;
    esac
}

extract_zip() {
    case $UNZIP_TOOL in
        (unzip) unzip -q "$1" -d "$2" ;;
        (bsdtar | tar) "$UNZIP_TOOL" -xf "$1" -C "$2" ;;
        (*) python3 -I -c 'import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])' "$1" "$2" ;;
    esac
}

read_zip_entries() {
    for rze_tool in $UNZIP_TOOLS; do
        UNZIP_TOOL=$rze_tool
        if list_zip_entries "$1" >"$2" 2>>"$WORK_DIR/entries.log" </dev/null && [ -s "$2" ]; then
            return 0
        fi
    done
    return 1
}

check_zip_entries() {
    while IFS= read -r cze_name || [ -n "$cze_name" ]; do
        case $cze_name in
            ('') continue ;;
            ("$BUNDLE_NAME"/*) ;;
            (*) die "The download contains an unexpected path: $cze_name" 'Nothing was installed.' ;;
        esac
        case "/$cze_name/" in
            (*/../* | */./* | *\\*) die "The download contains an unsafe path: $cze_name" 'Nothing was installed.' ;;
        esac
    done <"$1"
}

fetch_bundle() {
    fb_download="$WORK_DIR/download"
    mkdir -p "$fb_download"
    ZIP_PATH="$fb_download/$M_ZIP"
    fb_checksum="$fb_download/$M_ZIP$CHECKSUM_SUFFIX"
    human_size "$M_BYTES"
    download_or_die "Downloading $M_ZIP ($HUMAN_SIZE)" "$BASE_URL$M_ZIP" "$ZIP_PATH"
    download_or_die 'Downloading the checksum' "$BASE_URL$M_ZIP$CHECKSUM_SUFFIX" "$fb_checksum"
    file_size "$ZIP_PATH"
    human_size "$FILE_SIZE"
    step_done "Downloaded $M_ZIP  ${S_DIM}$HUMAN_SIZE${S_RESET}"
    fb_line=''
    IFS= read -r fb_line <"$fb_checksum" || :
    fb_listed=${fb_line%% *}
    sha256_of "$ZIP_PATH"
    if [ "$FILE_SIZE" != "$M_BYTES" ] || [ "$SHA256_OUT" != "$M_SHA256" ] || [ "$fb_listed" != "$M_SHA256" ]; then
        if ! is_lower_hex "$fb_listed" "$SHA256_LENGTH"; then
            fb_listed='(not a sha256 value)'
        fi
        die 'The download does not match its checksum, so nothing was installed.' \
            "manifest  $M_SHA256  $M_BYTES bytes" \
            "checksum  $fb_listed" \
            "download  $SHA256_OUT  $FILE_SIZE bytes" \
            'The site may be in the middle of an update. Try again in a few minutes.'
    fi
    fb_short=$(printf '%.12s' "$SHA256_OUT")
    step_done "Verified sha256  ${S_DIM}$fb_short...${S_RESET}"
    fb_entries="$WORK_DIR/entries.txt"
    if ! read_zip_entries "$ZIP_PATH" "$fb_entries"; then
        die "None of the unzip tools found here could list the files in the download (tried: $UNZIP_TOOLS)." \
            'The download matched its checksum, so the file itself is intact.' \
            'Install Info-ZIP unzip, bsdtar or python3 with your package manager, then run the installer again.' \
            'Nothing was installed.'
    fi
    check_zip_entries "$fb_entries"
    fb_extract="$WORK_DIR/extract"
    mkdir -p "$fb_extract"
    if ! run_step 'Unpacking' extract_zip "$ZIP_PATH" "$fb_extract"; then
        log_tail
        die 'Could not unpack the downloaded zip file.' "$LOG_TAIL" 'Nothing was installed.'
    fi
    if [ -n "$(find "$fb_extract" -type l 2>/dev/null)" ]; then
        die 'The download contains symbolic links, which this installer does not accept.' 'Nothing was installed.'
    fi
    EXTRACT_ROOT="$fb_extract/$BUNDLE_NAME"
    for fb_skill in $SEL_SKILLS; do
        if [ ! -f "$EXTRACT_ROOT/skills/$fb_skill/SKILL.md" ]; then
            die "The download does not contain the skill '$fb_skill'." 'Nothing was installed.'
        fi
    done
    list_count "$SEL_SKILLS"
    plural "$LIST_N" skill skills
    step_done "Unpacked $PLURAL"
}

write_marker() {
    {
        printf 'name=%s\n' "$2"
        printf 'version=%s\n' "$M_VERSION"
        printf 'commit=%s\n' "$M_COMMIT"
        printf 'installed_at=%s\n' "$INSTALLED_AT"
        printf 'source=%s\n' "$MARKER_SOURCE"
    } >"$1/$MARKER_FILE"
}

install_one() {
    io_target="$1/$2"
    plan_action "$io_target" "$2"
    INSTALL_RESULT=$PLAN_ACTION
    if [ "$PLAN_ACTION" = skip ]; then
        return 0
    fi
    io_stage="$1/.$2.sharpening-new-$$"
    io_old="$1/.$2.sharpening-old-$$"
    rm -rf "$io_stage" "$io_old"
    STAGE_PATH=$io_stage
    cp -R "$EXTRACT_ROOT/skills/$2" "$io_stage" || die "Could not copy '$2' into $1."
    write_marker "$io_stage" "$2" || die "Could not write the install marker in $1."
    if [ -e "$io_target" ] || [ -L "$io_target" ]; then
        SWAP_TARGET=$io_target
        SWAP_OLD=$io_old
        mv "$io_target" "$io_old" || die "Could not move the existing folder $io_target."
        if ! mv "$io_stage" "$io_target"; then
            mv "$io_old" "$io_target" || :
            die "Could not replace $io_target."
        fi
        SWAP_OLD=''
        SWAP_TARGET=''
        rm -rf "$io_old"
    else
        mv "$io_stage" "$io_target" || die "Could not create $io_target."
    fi
    STAGE_PATH=''
}

prepare_bases() {
    pb_index=1
    while [ "$pb_index" -le "$BASE_COUNT" ]; do
        base_get "$pb_index"
        mkdir -p "$BASE_PATH" 2>/dev/null || die "Could not create the folder $BASE_PATH."
        if [ ! -w "$BASE_PATH" ]; then
            die "The folder $BASE_PATH is not writable." 'Nothing was installed.'
        fi
        pb_index=$((pb_index + 1))
    done
}

apply_install_plan() {
    prepare_bases
    INSTALLED_AT=$(date -u '+%Y-%m-%dT%H:%M:%SZ')
    INSTALL_STARTED=1
    : >"$RESULT_FILE"
    aip_done=0
    while IFS="$TAB" read -r aip_action aip_base aip_skill aip_old; do
        base_get "$aip_base"
        if [ "$aip_action" = skip ]; then
            aip_result=skipped
        else
            install_one "$BASE_PATH" "$aip_skill"
            case $INSTALL_RESULT in
                (install) aip_result=installed ;;
                (update) aip_result=updated ;;
                (reinstall) aip_result=reinstalled ;;
                (replace) aip_result=replaced ;;
                (*) aip_result=skipped ;;
            esac
            if [ "$aip_result" != skipped ]; then
                aip_done=$((aip_done + 1))
            fi
        fi
        printf '%s\t%s\t%s\t%s\n' "$aip_result" "$aip_base" "$aip_skill" "$aip_old" >>"$RESULT_FILE"
    done <"$PLAN_FILE"
    INSTALL_STARTED=0
    INSTALLED_COUNT=$aip_done
    plural "$aip_done" 'skill folder' 'skill folders'
    step_done "Wrote $PLURAL"
}

install_command_text() {
    INSTALL_COMMAND="curl -fsSL $BASE_URL$INSTALLER_FILE | sh"
    ict_args=''
    if [ "$BASE_URL" != "$DEFAULT_BASE_URL" ]; then
        ict_args=" --base-url $BASE_URL"
    fi
    if [ "$1" = uninstall ]; then
        ict_args=" --uninstall$ict_args"
        if [ "$SCOPE" = user ]; then
            ict_args="$ict_args --scope user"
        elif [ "$PROJECT_DIR" != "$CURRENT_DIR" ]; then
            shell_quote "$PROJECT_DIR"
            ict_args="$ict_args --dir $QUOTED"
        fi
    fi
    if [ -n "$ict_args" ]; then
        INSTALL_COMMAND="$INSTALL_COMMAND -s --$ict_args"
    fi
}

next_step_line() {
    pad "$1" "$TOOL_LABEL_WIDTH"
    say "    ${S_BOLD}$PAD_OUT${S_RESET} $2"
}

print_install_result() {
    say ''
    if [ "$1" -gt 0 ]; then
        say "  ${S_OK}${S_BOLD}Done.${S_RESET} ${S_BOLD}$PRODUCT_TITLE $M_VERSION${S_RESET} is installed."
    else
        say "  ${S_WARN}${S_BOLD}Nothing was installed.${S_RESET}"
    fi
    say ''
    name_width "$SEL_SKILLS"
    print_action_file "$RESULT_FILE"
    if [ "$N_SKIP" -gt 0 ]; then
        say ''
        plural "$N_SKIP" folder folders
        note_warn "Skipped $PLURAL that this installer did not create."
        if [ "$N_SKIP" -eq 1 ]; then
            say '    Move it away, or run the installer again with --force to replace it.'
        else
            say '    Move them away, or run the installer again with --force to replace them.'
        fi
    fi
    if [ "$1" -gt 0 ]; then
        say ''
        say "  ${S_BOLD}Next steps${S_RESET}"
        if list_has "$SEL_TOOLS" claude; then
            next_step_line 'Claude Code' 'Start a new session, or run /reload-skills in an open one.'
        fi
        if list_has "$SEL_TOOLS" opencode; then
            next_step_line 'OpenCode' 'Restart OpenCode so it loads the new skills.'
        fi
        if list_has "$SEL_TOOLS" gemini; then
            next_step_line 'Gemini CLI' 'Run /skills reload in an open session, or start a new one.'
            if [ "$SCOPE" = project ]; then
                pad '' "$TOOL_LABEL_WIDTH"
                say "    $PAD_OUT ${S_DIM}With folder trust on, it reads project skills only in trusted folders.${S_RESET}"
            fi
        fi
        say ''
        say "  Then ask, for example: ${S_ACCENT}\"Set up Sharpening in this project and build a settings page.\"${S_RESET}"
        if opencode_project_warning "$SEL_TOOLS"; then
            say ''
            note_warn 'OPENCODE_DISABLE_PROJECT_CONFIG is set, so OpenCode skips project skills.'
            say '    Install for your user account instead, or unset the variable before starting OpenCode.'
        fi
    fi
    say ''
    install_command_text install
    say "  ${S_BOLD}Update${S_RESET}     ${S_DIM}run the installer again:${S_RESET} $INSTALL_COMMAND"
    install_command_text uninstall
    say "  ${S_BOLD}Uninstall${S_RESET}  $INSTALL_COMMAND"
    say ''
}

run_install() {
    pick_downloader
    pick_install_tools
    resolve_locations
    choose_mode
    if [ "$MODE" = tui ]; then
        tui_open
        setup_styles
    fi
    load_manifest
    validate_requested_skills
    detect_tools
    print_header install
    if [ "$MODE" = tui ]; then
        tui_step_scope 1 4 'Where should the skills go?'
        tui_step_tools 2 4
        tui_step_skills 3 4
        say ''
    else
        select_without_tui
        say ''
    fi
    if [ "$SCOPE" = project ] && [ "$PROJECT_IS_HOME" = 1 ]; then
        note_warn 'The project folder is your home folder, so these are also your user skill folders.'
        say ''
    fi
    compute_bases install
    build_install_plan
    if [ "$MODE" != batch ]; then
        print_review 4 4 "$SEL_SKILLS"
        if [ "$N_SKIP" -gt 0 ]; then
            plural "$N_SKIP" 'folder exists' 'folders exist'
            note_warn "$PLURAL without an install marker and will be skipped. Use --force to replace."
            say ''
        fi
        if [ "$N_ACTIVE" -gt 0 ]; then
            plural "$N_ACTIVE" 'skill folder' 'skill folders'
            confirm "Install $PLURAL?" yes
            say ''
        fi
    fi
    if [ "$N_ACTIVE" -eq 0 ]; then
        skipped_results
        print_install_result 0
        return 0
    fi
    fetch_bundle
    apply_install_plan
    print_install_result "$INSTALLED_COUNT"
}

skipped_results() {
    : >"$RESULT_FILE"
    while IFS="$TAB" read -r sr_action sr_rest; do
        if [ "$sr_action" = skip ]; then
            printf 'skipped\t%s\n' "$sr_rest" >>"$RESULT_FILE"
        fi
    done <"$PLAN_FILE"
}

uninstall_scope_step() {
    if [ "$MODE" = tui ]; then
        tui_step_scope 1 2 'Where should the skills be removed from?'
        return 0
    fi
    SCOPE=${OPT_SCOPE:-project}
    if [ -n "$OPT_SCOPE" ]; then
        scope_answer 'from --scope'
    else
        scope_answer 'default'
    fi
}

run_uninstall() {
    resolve_locations
    choose_mode
    if [ "$MODE" = tui ]; then
        tui_open
        setup_styles
    fi
    print_header uninstall
    uninstall_scope_step
    SEL_TOOLS=${OPT_TOOLS:-$TOOL_ORDER}
    join_tools "$SEL_TOOLS"
    if [ -n "$OPT_TOOLS" ]; then
        print_answer 'Tools' "$JOINED" '' 'from --tools'
    else
        print_answer 'Tools' "$JOINED" '' 'all'
    fi
    say ''
    compute_bases uninstall
    build_uninstall_plan
    if [ "$N_ACTIVE" -eq 0 ]; then
        say '  No skill folders created by this installer were found in:'
        ru_index=1
        while [ "$ru_index" -le "$BASE_COUNT" ]; do
            base_get "$ru_index"
            display_path "$BASE_PATH"
            say "    $DISPLAY_PATH"
            ru_index=$((ru_index + 1))
        done
        say ''
        return 0
    fi
    ru_names=$(cut -f3 "$PLAN_FILE" | tr '\n' ' ')
    if [ "$MODE" = tui ]; then
        print_review 2 2 "$ru_names"
    else
        name_width "$ru_names"
        print_action_file "$PLAN_FILE"
    fi
    if [ "$MODE" != batch ]; then
        plural "$N_ACTIVE" 'skill folder' 'skill folders'
        confirm "Remove $PLURAL?" no
    fi
    ru_removed=0
    while IFS="$TAB" read -r ru_action ru_base ru_rest; do
        if [ "$ru_action" != remove ]; then
            continue
        fi
        ru_skill=${ru_rest%%"$TAB"*}
        base_get "$ru_base"
        if marker_read "$BASE_PATH/$ru_skill" "$ru_skill"; then
            rm -rf "${BASE_PATH:?}/$ru_skill" || die "Could not remove $BASE_PATH/$ru_skill."
            ru_removed=$((ru_removed + 1))
        fi
    done <"$PLAN_FILE"
    plural "$ru_removed" 'skill folder' 'skill folders'
    say ''
    say "  ${S_OK}${S_BOLD}Done.${S_RESET} Removed $PLURAL."
    say ''
}

run_list() {
    pick_downloader
    load_manifest
    say "$PRODUCT_TITLE $M_VERSION  (commit $M_COMMIT_SHORT)"
    say "Source: $BASE_URL"
    say ''
    name_width "$M_SKILLS"
    rl_title_width=$((TITLE_WIDTH + 2))
    while IFS="$TAB" read -r rl_name rl_title rl_summary; do
        pad "$rl_name" "$((PAF_NAME_WIDTH + 2))"
        rl_name_text=$PAD_OUT
        pad "$rl_title" "$rl_title_width"
        say "  ${S_BOLD}$rl_name_text${S_RESET}$PAD_OUT${S_DIM}$rl_summary${S_RESET}"
    done <"$SKILLS_TSV"
}

run_version() {
    pick_downloader
    load_manifest
    say "$BUNDLE_NAME $M_VERSION"
}

main() {
    init_constants
    init_state
    parse_args "$@"
    setup_styles
    detect_utf8
    if [ "$OPT_HELP" = 1 ]; then
        usage
        return 0
    fi
    if [ -n "$OPT_BASE_URL" ]; then
        normalize_base_url "$OPT_BASE_URL"
    else
        normalize_base_url "${SHARPENING_SKILLS_BASE_URL:-$DEFAULT_BASE_URL}"
    fi
    trap cleanup EXIT
    trap 'on_signal "$EXIT_SIGINT"' INT
    trap 'on_signal "$EXIT_SIGTERM"' TERM
    trap 'on_signal "$EXIT_SIGHUP"' HUP
    trap 'on_signal "$EXIT_SIGQUIT"' QUIT
    WORK_DIR=$(mktemp -d "${TMPDIR:-/tmp}/sharpening-skills.XXXXXX") || die 'Could not create a temporary folder.'
    SKILLS_TSV="$WORK_DIR/skills.tsv"
    PLAN_FILE="$WORK_DIR/plan.tsv"
    RESULT_FILE="$WORK_DIR/result.tsv"
    KEY_FILE="$WORK_DIR/key"
    : >"$SKILLS_TSV"
    if [ "$OPT_VERSION" = 1 ]; then
        run_version
    elif [ "$OPT_LIST" = 1 ]; then
        run_list
    elif [ "$OPT_UNINSTALL" = 1 ]; then
        run_uninstall
    else
        run_install
    fi
}

main "$@"
