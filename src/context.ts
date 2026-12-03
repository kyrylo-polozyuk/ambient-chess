import { type AuthenticatedClient, type SyncedDocument } from "@audiotool/nexus"
import { createContext } from "react"

export type AudiotoolContextType = {
  client: AuthenticatedClient | undefined
  nexus: SyncedDocument | undefined
}

export const AudiotoolContext = createContext<AudiotoolContextType>({
  client: undefined,
  nexus: undefined,
})
