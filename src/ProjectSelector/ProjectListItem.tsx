import { Icons } from "../components/Icon"
import { trimUsername } from "../utils/username"
import type { ProjectListItemType } from "./ProjectList"
import "./ProjectListItem.css"
import { AUDIOTOOL_STUDIO_BASE } from "./projectId"

type ProjectListItemProps = {
  project: ProjectListItemType
  onClick: () => void
  disabled?: boolean
}

export const ProjectListItem = ({
  project,
  onClick,
  disabled = false,
}: ProjectListItemProps) => {
  const userNames = project.userNames ?? []
  const hasMultipleUsers = userNames.length > 1
  const collaboratorNames = userNames.map(trimUsername).join(", ")
  const studioUrl = `${AUDIOTOOL_STUDIO_BASE}${project.id}`

  return (
    <a
      href={studioUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        if (disabled) {
          e.preventDefault()
          return
        }
        onClick()
      }}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : undefined}
      className={`project-list-item secondary${disabled ? " is-disabled" : ""}`}
    >
      <span className="project-list-item-content">
        {project.displayName}
        {hasMultipleUsers && collaboratorNames && (
          <span className="project-list-item-collaborators">
            {" "}
            ({collaboratorNames})
          </span>
        )}
      </span>
      {hasMultipleUsers && (
        <span
          className="project-list-item-icon"
          title={
            collaboratorNames
              ? `Multiple collaborators: ${collaboratorNames}`
              : "Multiple collaborators"
          }
        >
          <Icons.Users />
        </span>
      )}
    </a>
  )
}
