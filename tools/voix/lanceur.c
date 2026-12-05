/* « Fabriquer les voix.exe » : lanceur Windows du programme de fabrication des voix de Missale Fidelium.
 *
 * 1. Première fois : installe tout ce qu'il faut (programme\installer.cmd, fenêtre noire avec explications),
 *    dans %LOCALAPPDATA%\MFvoix (chemin court : évite les chemins trop longs de Windows).
 * 2. Lance la fenêtre du programme (python programme\fabrique.py, console cachée), en priorité basse, et attend qu'elle se ferme.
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
#include <stdarg.h>

static wchar_t D[MAX_PATH], W[MAX_PATH];
static const wchar_t *TITRE = L"Missale Fidelium · voix";

/* assemble des morceaux de texte (pas de swprintf : son « %s » change de sens selon le compilateur) */
static void J(wchar_t *d, size_t n, ...) {
  va_list a; va_start(a, n); d[0] = 0; const wchar_t *x;
  while ((x = va_arg(a, const wchar_t *)) != NULL) { size_t l = wcslen(d); if (l + wcslen(x) + 1 > n) break; wcscat(d, x); }
  va_end(a);
}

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

  J(f, MAX_PATH, D, L"\\programme\\fabrique.py", NULL);
  if (!existe(f)) {
    MessageBoxW(NULL, L"Le dossier « programme » est introuvable à côté de ce fichier.\n\n"
                L"Décompressez d’abord tout le fichier zip (clic droit → Extraire tout), puis lancez « Fabriquer les voix.exe » depuis le dossier extrait.",
                TITRE, MB_ICONWARNING);
    return 1;
  }

  /* dossier de travail : %LOCALAPPDATA%\MFvoix (Python, moteur, modèle de voix) */
  if (SHGetFolderPathW(NULL, CSIDL_LOCAL_APPDATA, NULL, 0, f) != S_OK) GetTempPathW(MAX_PATH, f);
  J(W, MAX_PATH, f, L"\\MFvoix", NULL);
  CreateDirectoryW(W, NULL);
  SetEnvironmentVariableW(L"MFW", W);
  SetEnvironmentVariableW(L"MFD", D);
  J(f, MAX_PATH, W, L"\\cache", NULL);  SetEnvironmentVariableW(L"UV_CACHE_DIR", f);
  J(f, MAX_PATH, W, L"\\python", NULL); SetEnvironmentVariableW(L"UV_PYTHON_INSTALL_DIR", f);
  J(f, MAX_PATH, W, L"\\hf", NULL);     SetEnvironmentVariableW(L"HF_HOME", f);
  SetEnvironmentVariableW(L"UV_LINK_MODE", L"copy");
  SetEnvironmentVariableW(L"UV_NO_CONFIG", L"1");
  SetEnvironmentVariableW(L"HF_HUB_DISABLE_XET", L"1");
  SetEnvironmentVariableW(L"HF_HUB_DISABLE_TELEMETRY", L"1");
  SetEnvironmentVariableW(L"HF_HUB_DISABLE_SYMLINKS_WARNING", L"1");
  SetEnvironmentVariableW(L"PYTHONIOENCODING", L"utf-8");
  SetEnvironmentVariableW(L"PYTHONUTF8", L"1");

  /* 1. installation (première fois, ou installation interrompue) */
  J(python, MAX_PATH, W, L"\\venv\\Scripts\\python.exe", NULL);
  J(f, MAX_PATH, W, L"\\venv\\PRET", NULL);
  if (!existe(f)) {
    J(cmd, 4096, L"cmd.exe /c \"\"", D, L"\\programme\\installer.cmd\"\"", NULL);
    DWORD c = lancer(cmd, 1, CREATE_NEW_CONSOLE, 1);
    if (c != 0 || !existe(f)) {
      MessageBoxW(NULL, L"La préparation n’a pas pu se terminer (connexion internet coupée ?).\n\n"
                  L"Relancez « Fabriquer les voix.exe » : elle reprendra là où elle s’est arrêtée.", TITRE, MB_ICONWARNING);
      return 1;
    }
  }

  /* 2. la fenêtre du programme, en priorité basse. python.exe avec console cachée (CREATE_NO_WINDOW) :
     le pythonw de l'environnement uv ouvrait une fenêtre noire chez Steven. */
  J(cmd, 4096, L"\"", python, L"\" \"", D, L"\\programme\\fabrique.py\" ", args ? args : L"", NULL);
  DWORD rc = lancer(cmd, 1, BELOW_NORMAL_PRIORITY_CLASS | CREATE_NO_WINDOW, 1);
  if (rc == 9999) {   /* Python introuvable : installation abîmée, on la refera au prochain lancement */
    J(f, MAX_PATH, W, L"\\venv\\PRET", NULL); DeleteFileW(f);
    MessageBoxW(NULL, L"Le programme n’a pas pu démarrer. Relancez « Fabriquer les voix.exe » : la préparation sera refaite.", TITRE, MB_ICONWARNING);
    return 1;
  }
  J(f, MAX_PATH, D, L"\\programme\\NETTOYER", NULL);
  if (rc != 0 && !existe(f)) {
    J(cmd, 4096, L"Le programme s’est arrêté à cause d’une erreur (code ", NULL);
    { wchar_t n[16]; _ultow(rc, n, 10); wcscat(cmd, n); }
    wcscat(cmd, L").\n\nRelancez « Fabriquer les voix.exe » : le travail déjà fait est gardé.\nSi ça recommence, envoyez à Ludwig le fichier journal.txt qui est dans :\n");
    wcscat(cmd, W);
    MessageBoxW(NULL, cmd, TITRE, MB_ICONWARNING);
    return 1;
  }

  /* 3. fini et zip vérifié : on supprime tout ce qui a servi */
  J(f, MAX_PATH, D, L"\\programme\\NETTOYER", NULL);
  if (existe(f)) {
    J(f, MAX_PATH, D, L"\\programme\\nettoyer.cmd", NULL);
    GetTempPathW(MAX_PATH, sur); wcscat(sur, L"mfvoix-nettoyer.cmd");
    CopyFileW(f, sur, FALSE);
    if (mx) { ReleaseMutex(mx); CloseHandle(mx); }
    J(cmd, 4096, L"cmd.exe /c \"\"", sur, L"\"\"", NULL);
    lancer(cmd, 0, CREATE_NO_WINDOW, 0);
  }
  return 0;
}
