import { type SyncedDocument } from "@audiotool/nexus"
import { useCallback, useEffect, useState } from "react"
import { LoginScreen } from "./LoginScreen"
import { ProjectSelector } from "./ProjectSelector/ProjectSelector"
import { buildAudiotoolStudioUrl } from "./ProjectSelector/projectId"
import { ProjectSyncedComponent } from "./ProjectSyncedComponent"
import { Footer } from "./components/Footer"
import { Icons } from "./components/Icon"
import { AudiotoolContext } from "./context"
import { useDialog } from "./dialog/useDialog"
import { useAuth } from "./hooks/useAuth"
import { SettingsProvider } from "./settings/SettingsProvider"

export const App = () => {
  const { client, authStatus, loading, authError, handleLogin, handleLogout } =
    useAuth()
  const { showDialog, closeDialog } = useDialog()

  const [nexus, setNexus] = useState<SyncedDocument | undefined>(undefined)
  const [projectUrl, setProjectUrl] = useState<string>("")

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const urlParam = params.get("projectUrl")
    if (urlParam) setProjectUrl(urlParam)
  }, [])

  const logout = () => {
    if (client === undefined) return
    setNexus(undefined)
    setProjectUrl("")
    window.history.replaceState({}, "", window.location.pathname)
    handleLogout()
  }

  const handleProjectConnected = (
    newDocument: SyncedDocument,
    projectUrl: string,
  ) => {
    setNexus(newDocument)
    setProjectUrl(projectUrl)
  }

  const handleCloseProject = useCallback(async () => {
    const params = new URLSearchParams(window.location.search)
    params.delete("projectUrl")
    window.history.replaceState(
      {},
      "",
      params.toString()
        ? `${window.location.pathname}?${params.toString()}`
        : window.location.pathname,
    )
    if (nexus !== undefined) await nexus.stop()
    setNexus(undefined)
  }, [nexus])

  const getAppContents = (): React.ReactNode => {
    if (client === undefined) return null
    if (nexus === undefined) {
      return (
        <ProjectSelector
          client={client}
          onProjectConnected={handleProjectConnected}
          projectUrl={projectUrl}
          onProjectUrlChange={setProjectUrl}
        />
      )
    }
    return (
      <ProjectSyncedComponent
        projectUrl={projectUrl}
        onClose={handleCloseProject}
      />
    )
  }

  return (
    <AudiotoolContext.Provider value={{ client, nexus: nexus }}>
      <SettingsProvider>
        <div className="column app-container">
          <div className="row full-width top-bar">
            <div className="title-container">
              <button
                type="button"
                className="title hug tertiary"
                onClick={() => {
                  if (nexus === undefined) return
                  const id = "exit-confirmation"
                  showDialog({
                    id,
                    title: "Exit game",
                    content: <p>Are you sure?</p>,
                    buttons: [
                      { label: "Cancel", onClick: () => closeDialog(id) },
                      {
                        label: "Exit",
                        variant: "warning",
                        onClick: () => {
                          closeDialog(id)
                          void handleCloseProject()
                        },
                      },
                    ],
                  })
                }}
              >
                <Icons.ChessQueen />
                <span>Ambient Chess</span>
              </button>
            </div>
            <div className="user-info">
              {authStatus === "logged-in" && nexus && client && projectUrl && (
                <a
                  className="hug primary"
                  href={buildAudiotoolStudioUrl(projectUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ▶ Open Studio
                </a>
              )}
              <button
                className={`hug responsive ${loading ? "loading" : ""}`}
                onClick={() => {
                  if (authStatus === "logged-in") logout()
                  else handleLogin()
                }}
                disabled={loading}
              >
                {authStatus === "logged-in" ? (
                  <>
                    <Icons.LogOut />
                    <span>Log out</span>
                  </>
                ) : (
                  <>
                    {loading ? (
                      <Icons.Loader className="loading-spinner" />
                    ) : (
                      <Icons.LogIn />
                    )}
                    <span>{loading ? "Redirecting..." : "Log in"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
          <div className="column grow full-width app-content">
            <LoginScreen
              authStatus={authStatus}
              loading={loading}
              authError={authError}
              handleLogin={handleLogin}
            />
            {getAppContents()}
          </div>
          <Footer />
        </div>
      </SettingsProvider>
    </AudiotoolContext.Provider>
  )
}
