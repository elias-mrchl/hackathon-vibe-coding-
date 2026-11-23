/**
 * CONTRATS DE DONNÉES DU PROJET (Rôle 1 - Lead Architect)
 * 
 * Source de vérité unique partagée entre le Frontend (Rôles 3 & 4),
 * le Backend (Rôle 2) et le Prompt Engine (Rôle 5).
 * 
 * Définissez ici vos interfaces et vos types de données dès que le brief du hackathon est lancé !
 */

export interface AppState {
  ready: boolean;
  timestamp: string;
}
