import type { AudiotoolClient, SyncedDocument } from "@audiotool/nexus"
import { useCallback, useEffect, useState } from "react"
import { Icons } from "../components/Icon"
import { GetStartedIntro } from "./GetStartedIntro"
import { ProjectList } from "./ProjectList"
import "./ProjectSelector.css"
import {
  AUDIOTOOL_STUDIO_BASE,
  extractProjectId,
  openAudiotoolInWindow,
} from "./projectId"

type ProjectSelectorProps = {
  client: AudiotoolClient
  onProjectConnected: (
    syncedDocument: SyncedDocument,
    projectUrl: string,
  ) => void
  onProjectUrlChange: (projectUrl: string) => void
  projectUrl?: string
}

export const ProjectSelector = ({
  client,
  onProjectConnected,
  onProjectUrlChange,
  projectUrl,
}: ProjectSelectorProps) => {
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | undefined>(undefined)
  const [showProjectList, setShowProjectList] = useState<boolean>(false)

  const connectToProject = useCallback(
    async (urlToUse: string) => {
      if (!urlToUse || urlToUse.trim().length === 0) {
        setError("Project URL is required")
        return
      }
      const currentUrl = urlToUse

      setLoading(true)
      setError(undefined)

      // Extract project ID from URL
      const projectId = extractProjectId(currentUrl)

      // Update URL parameter (store the original input)
      const params = new URLSearchParams(window.location.search)
      params.set("projectUrl", currentUrl.trim())
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}?${params.toString()}`,
      )

      try {
        const syncedDocument = await client.open(projectId)

        // Start syncing
        await syncedDocument.start()
        onProjectConnected(syncedDocument, currentUrl.trim())
        setLoading(false)
      } catch (e) {
        setLoading(false)
        if (typeof e === "string") {
          setError(e)
        } else if (e instanceof Error) {
          setError(e.message)
        }
      }
    },
    [client, onProjectConnected],
  )

  const handleProjectSelected = (projectId: string) => {
    const projectUrl = `${AUDIOTOOL_STUDIO_BASE}${projectId}`
    void connectToProject(projectUrl)
  }

  useEffect(() => {
    // if projectUrl in URL matches the projectUrl prop, automatically connect to the project
    const params = new URLSearchParams(window.location.search)
    const urlParam = params.get("projectUrl")
    if (urlParam === projectUrl && urlParam) {
      void connectToProject(urlParam)
    }
  }, [projectUrl, connectToProject])

  const createNewProject = async () => {
    setLoading(true)
    setError(undefined)

    const response = await client.projects.createProject({
      project: {
        displayName: "Ambient Chess",
      },
    })

    if (response instanceof Error) {
      setLoading(false)
      setError(response.message)
      return
    }

    if (response.project === undefined) {
      setLoading(false)
      return
    }

    const projectId = response.project.name.replace("projects/", "")
    const projectUrl = `${AUDIOTOOL_STUDIO_BASE}${projectId}`
    openAudiotoolInWindow(projectUrl)
    onProjectUrlChange(projectUrl)
    void connectToProject(projectUrl)
  }

  return (
    <div className="column grow center project-selector-container">
      <h2>Get Started</h2>
      <GetStartedIntro />

      <div className="column grow full-width">
        <div className="row full-width small-gap center">
          <button
            className={`primary ${loading ? "loading" : ""}`}
            onClick={() => {
              void createNewProject()
            }}
            disabled={loading}
          >
            {loading ? (
              <Icons.Loader className="loading-spinner" />
            ) : (
              <Icons.Add />
            )}
            {loading ? "Connecting" : "New Game & Project"}
          </button>
          {!showProjectList && (
            <button
              className="secondary hug"
              onClick={() => setShowProjectList(true)}
              disabled={loading}
            >
              <Icons.List />
              Existing
            </button>
          )}
        </div>

        {showProjectList && !loading && (
          <ProjectList
            client={client}
            onSelected={handleProjectSelected}
            disabled={loading}
          />
        )}
      </div>

      {error && <p className="error">{error}</p>}
    </div>
  )
}
