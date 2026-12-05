/* « Fabriquer les voix.exe » : lanceur Windows du programme de fabrication des voix de Missale Fidelium.
 *
 * 1. Première fois : installe tout ce qu'il faut (programme\installer.cmd, fenêtre noire avec explications),
 *    dans %LOCALAPPDATA%\MFvoix (chemin court : évite les chemins trop longs de Windows).
 * 2. Lance la fenêtre du programme (pythonw programme\fabrique.py), en priorité basse, et attend qu'elle se ferme.
 * 3. Si le travail est fini et le zip vérifié (fichier programme\NETTOYER), supprime tout : MFvoix, ce dossier,
 *    le démarrage automatique. Il ne reste que « Voix Missale Fidelium.zip » sur le Bureau.
 *
 * Compilation (Linux) : voir tools/voix/paquet.py (x86_64-w64-mingw32-gcc, sans console). */
#ifndef UNICODE
#define UNICODE
#endif
#ifndef _UNICODE
#define _UNICODE
#endif
#include <windows.h>
#include <shlobj.h>
#include <stdio.h>
#include <wchar.h>

static wchar_t D[MAX_PATH], W[MAX_PATH];
static const wchar_t *TITRE = L"Missale Fidelium · voix";

static int existe(const wchar_t *p) { return GetFileAttributesW(p) != INVALID_FILE_ATTRIBUTES; }

static DWORD lancer(wchar_t *cmd, int montrer, DWORD flags, int attendre) {
  STARTUPINFOW si = {0}; PROCESS_INFORMATION pi = {0}; DWORD code = 0;
  si.cb = sizeof si; si.dwFlags = STARTF_USESHOWWINDOW; si.wShowWindow = montrer ? SW_SHOWNORMAL : SW_HIDE;
  if (!CreateProcessW(NULL, cmd, NULL, NULL, FALSE, flags, NULL, D, &si, &pi)) return 9999;
  if (attendre) { WaitForSingleObject(pi.hProcess, INFINITE); GetExitCodeProcess(pi.hProcess, &code); }
  CloseHandle(pi.hThread); CloseHandle(pi.hProcess);
  return code;
}

int WINAPI wWinMain(HINSTANCE h, HINSTANCE p, PWSTR args, int show) {
  wchar_t f[MAX_PATH], cmd[4096], python[MAX_PATH], sur[MAX_PATH];
  (void)h; (void)p; (void)show;

  /* un seul lancement à la fois (démarrage automatique + double-clic) */
  HANDLE mx = CreateMutexW(NULL, TRUE, L"MissaleFidelium-voix");
  if (mx && GetLastError() == ERROR_ALREADY_EXISTS) {
    MessageBoxW(NULL, L"La fabrication des voix est déjà en cours (regardez dans la barre des tâches).", TITRE, MB_ICONINFORMATION);
    return 0;
  }

  GetModuleFileNameW(NULL, D, MAX_PATH);
  wchar_t *s = wcsrchr(D, L'\\'); if (s) *s = 0;
  SetCurrentDirectoryW(D);

  swprintf(f, MAX_PATH, L"%s\\programme\\fabrique.py", D);
  if (!existe(f)) {
    MessageBoxW(NULL, L"Le dossier « programme » est introuvable à côté de ce fichier.\n\n"
                L"Décompressez d’abord tout le fichier zip (clic droit → Extraire tout), puis lancez « Fabriquer les voix.exe » depuis le dossier extrait.",
                TITRE, MB_ICONWARNING);
    return 1;
  }

  /* dossier de travail : %LOCALAPPDATA%\MFvoix (Python, moteur, modèle de voix) */
  if (SHGetFolderPathW(NULL, CSIDL_LOCAL_APPDATA, NULL, 0, f) != S_OK) GetTempPathW(MAX_PATH, f);
  swprintf(W, MAX_PATH, L"%s\\MFvoix", f);
  CreateDirectoryW(W, NULL);
  SetEnvironmentVariableW(L"MFW", W);
  SetEnvironmentVariableW(L"MFD", D);
  swprintf(f, MAX_PATH, L"%s\\cache", W);  SetEnvironmentVariableW(L"UV_CACHE_DIR", f);
  swprintf(f, MAX_PATH, L"%s\\python", W); SetEnvironmentVariableW(L"UV_PYTHON_INSTALL_DIR", f);
  swprintf(f, MAX_PATH, L"%s\\hf", W);     SetEnvironmentVariableW(L"HF_HOME", f);
  SetEnvironmentVariableW(L"UV_LINK_MODE", L"copy");
  SetEnvironmentVariableW(L"UV_NO_CONFIG", L"1");
  SetEnvironmentVariableW(L"HF_HUB_DISABLE_XET", L"1");
  SetEnvironmentVariableW(L"HF_HUB_DISABLE_TELEMETRY", L"1");
  SetEnvironmentVariableW(L"PYTHONIOENCODING", L"utf-8");
  SetEnvironmentVariableW(L"PYTHONUTF8", L"1");

  /* 1. installation (première fois, ou installation interrompue) */
  swprintf(python, MAX_PATH, L"%s\\venv\\Scripts\\pythonw.exe", W);
  swprintf(f, MAX_PATH, L"%s\\venv\\PRET", W);
  if (!existe(f)) {
    swprintf(cmd, 4096, L"cmd.exe /c \"\"%s\\programme\\installer.cmd\"\"", D);
    DWORD c = lancer(cmd, 1, CREATE_NEW_CONSOLE, 1);
    if (c != 0 || !existe(f)) {
      MessageBoxW(NULL, L"La préparation n’a pas pu se terminer (connexion internet coupée ?).\n\n"
                  L"Relancez « Fabriquer les voix.exe » : elle reprendra là où elle s’est arrêtée.", TITRE, MB_ICONWARNING);
      return 1;
    }
  }

  /* 2. la fenêtre du programme, en priorité basse */
  swprintf(cmd, 4096, L"\"%s\" \"%s\\programme\\fabrique.py\" %s", python, D, args ? args : L"");
  lancer(cmd, 1, BELOW_NORMAL_PRIORITY_CLASS, 1);

  /* 3. fini et zip vérifié : on supprime tout ce qui a servi */
  swprintf(f, MAX_PATH, L"%s\\programme\\NETTOYER", D);
  if (existe(f)) {
    swprintf(f, MAX_PATH, L"%s\\programme\\nettoyer.cmd", D);
    GetTempPathW(MAX_PATH, sur); wcscat(sur, L"mfvoix-nettoyer.cmd");
    CopyFileW(f, sur, FALSE);
    if (mx) { ReleaseMutex(mx); CloseHandle(mx); }
    swprintf(cmd, 4096, L"cmd.exe /c \"\"%s\"\"", sur);
    lancer(cmd, 0, CREATE_NO_WINDOW, 0);
  }
  return 0;
}
