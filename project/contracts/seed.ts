/**
 * DONNÉES DE SEED AUTO-GÉNÉRÉES PAR SEED DATA FORGE
 * Généré le : 2026-11-23 16:11:03 UTC
 * 
 * Consommable directement dans vos composants React ou votre API Backend :
 * import { SEED_USERS, SEED_METRICS, SEED_ACTIVITIES, SEED_ITEMS } from '@contracts/seed';
 */

export interface SeedUser {
  id: string;
  name: string;
  email: string;
  role: string;
  company: string;
  avatar: string;
  status: 'active' | 'idle' | 'busy';
  joinedAt: string;
}

export interface SeedMetric {
  date: string;
  displayDate: string;
  activeUsers: number;
  apiRequests: number;
  latencyMs: number;
  satisfactionRate: number;
}

export interface SeedActivity {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  action: string;
  category: string;
  timestamp: string;
  relativeTime: string;
}

export interface SeedItem {
  id: string;
  title: string;
  tag: string;
  score: number;
  statusBadge: string;
  authorName: string;
  authorAvatar: string;
  updatedAt: string;
}

export const SEED_DATA = {
  "generatedAt": "2026-11-23T16:11:03.622858+00:00",
  "summary": {
    "totalUsers": 8,
    "metricsDataPoints": 31,
    "activitiesCount": 12,
    "itemsCount": 6
  },
  "users": [
    {
      "id": "usr_001",
      "name": "Chloé Roux",
      "email": "chloé.roux@euratechlabs.io",
      "role": "VP of Product",
      "company": "EuraTech Labs",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      "status": "active",
      "joinedAt": "2026-01-14"
    },
    {
      "id": "usr_002",
      "name": "Gabriel Laurent",
      "email": "gabriel.laurent@hexascale.io",
      "role": "Lead AI Engineer",
      "company": "HexaScale",
      "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      "status": "busy",
      "joinedAt": "2026-05-27"
    },
    {
      "id": "usr_003",
      "name": "Alexandre Morel",
      "email": "alexandre.morel@pulsemetrics.io",
      "role": "Chief Data Officer",
      "company": "OmniData",
      "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      "status": "idle",
      "joinedAt": "2026-09-02"
    },
    {
      "id": "usr_004",
      "name": "Maxime Marchal",
      "email": "maxime.marchal@lillequantum.io",
      "role": "Senior Fullstack Developer",
      "company": "NeuralFlow",
      "avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      "status": "busy",
      "joinedAt": "2026-03-19"
    },
    {
      "id": "usr_005",
      "name": "Margaux Fontaine",
      "email": "margaux.fontaine@omnidata.io",
      "role": "Solutions Architect",
      "company": "NeuralFlow",
      "avatar": "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      "status": "idle",
      "joinedAt": "2026-05-29"
    },
    {
      "id": "usr_006",
      "name": "Antoine Marchal",
      "email": "antoine.marchal@euratechlabs.io",
      "role": "Machine Learning Researcher",
      "company": "OmniData",
      "avatar": "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
      "status": "busy",
      "joinedAt": "2026-05-13"
    },
    {
      "id": "usr_007",
      "name": "Arthur Fontaine",
      "email": "arthur.fontaine@omnidata.io",
      "role": "Senior Fullstack Developer",
      "company": "OmniData",
      "avatar": "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
      "status": "active",
      "joinedAt": "2026-03-22"
    },
    {
      "id": "usr_008",
      "name": "Théo Simon",
      "email": "théo.simon@vibecoreai.io",
      "role": "Chief Data Officer",
      "company": "EuraTech Labs",
      "avatar": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
      "status": "busy",
      "joinedAt": "2026-07-05"
    }
  ],
  "metrics": [
    {
      "date": "2026-10-24",
      "displayDate": "24 Oct",
      "activeUsers": 1197,
      "apiRequests": 6084,
      "latencyMs": 425,
      "satisfactionRate": 94.4
    },
    {
      "date": "2026-10-25",
      "displayDate": "25 Oct",
      "activeUsers": 1239,
      "apiRequests": 5184,
      "latencyMs": 448,
      "satisfactionRate": 94.3
    },
    {
      "date": "2026-10-26",
      "displayDate": "26 Oct",
      "activeUsers": 1233,
      "apiRequests": 5317,
      "latencyMs": 461,
      "satisfactionRate": 94.3
    },
    {
      "date": "2026-10-27",
      "displayDate": "27 Oct",
      "activeUsers": 1268,
      "apiRequests": 5209,
      "latencyMs": 450,
      "satisfactionRate": 94.3
    },
    {
      "date": "2026-10-28",
      "displayDate": "28 Oct",
      "activeUsers": 1348,
      "apiRequests": 5130,
      "latencyMs": 420,
      "satisfactionRate": 94.4
    },
    {
      "date": "2026-10-29",
      "displayDate": "29 Oct",
      "activeUsers": 1325,
      "apiRequests": 6099,
      "latencyMs": 431,
      "satisfactionRate": 94.4
    },
    {
      "date": "2026-10-30",
      "displayDate": "30 Oct",
      "activeUsers": 1361,
      "apiRequests": 5680,
      "latencyMs": 415,
      "satisfactionRate": 95.1
    },
    {
      "date": "2026-10-31",
      "displayDate": "31 Oct",
      "activeUsers": 1366,
      "apiRequests": 5540,
      "latencyMs": 438,
      "satisfactionRate": 95.0
    },
    {
      "date": "2026-11-01",
      "displayDate": "01 Nov",
      "activeUsers": 1460,
      "apiRequests": 6934,
      "latencyMs": 402,
      "satisfactionRate": 95.2
    },
    {
      "date": "2026-11-02",
      "displayDate": "02 Nov",
      "activeUsers": 1458,
      "apiRequests": 6163,
      "latencyMs": 428,
      "satisfactionRate": 95.4
    },
    {
      "date": "2026-11-03",
      "displayDate": "03 Nov",
      "activeUsers": 1492,
      "apiRequests": 7750,
      "latencyMs": 437,
      "satisfactionRate": 95.3
    },
    {
      "date": "2026-11-04",
      "displayDate": "04 Nov",
      "activeUsers": 1560,
      "apiRequests": 6331,
      "latencyMs": 383,
      "satisfactionRate": 95.5
    },
    {
      "date": "2026-11-05",
      "displayDate": "05 Nov",
      "activeUsers": 1571,
      "apiRequests": 7168,
      "latencyMs": 432,
      "satisfactionRate": 96.2
    },
    {
      "date": "2026-11-06",
      "displayDate": "06 Nov",
      "activeUsers": 1528,
      "apiRequests": 7887,
      "latencyMs": 389,
      "satisfactionRate": 96.2
    },
    {
      "date": "2026-11-07",
      "displayDate": "07 Nov",
      "activeUsers": 1590,
      "apiRequests": 7883,
      "latencyMs": 395,
      "satisfactionRate": 96.0
    },
    {
      "date": "2026-11-08",
      "displayDate": "08 Nov",
      "activeUsers": 1616,
      "apiRequests": 6228,
      "latencyMs": 405,
      "satisfactionRate": 96.1
    },
    {
      "date": "2026-11-09",
      "displayDate": "09 Nov",
      "activeUsers": 1659,
      "apiRequests": 8072,
      "latencyMs": 376,
      "satisfactionRate": 96.3
    },
    {
      "date": "2026-11-10",
      "displayDate": "10 Nov",
      "activeUsers": 1669,
      "apiRequests": 8334,
      "latencyMs": 373,
      "satisfactionRate": 96.6
    },
    {
      "date": "2026-11-11",
      "displayDate": "11 Nov",
      "activeUsers": 1701,
      "apiRequests": 8374,
      "latencyMs": 400,
      "satisfactionRate": 96.5
    },
    {
      "date": "2026-11-12",
      "displayDate": "12 Nov",
      "activeUsers": 1742,
      "apiRequests": 7215,
      "latencyMs": 368,
      "satisfactionRate": 96.7
    },
    {
      "date": "2026-11-13",
      "displayDate": "13 Nov",
      "activeUsers": 1743,
      "apiRequests": 6708,
      "latencyMs": 349,
      "satisfactionRate": 96.6
    },
    {
      "date": "2026-11-14",
      "displayDate": "14 Nov",
      "activeUsers": 1814,
      "apiRequests": 8857,
      "latencyMs": 390,
      "satisfactionRate": 97.6
    },
    {
      "date": "2026-11-15",
      "displayDate": "15 Nov",
      "activeUsers": 1802,
      "apiRequests": 7054,
      "latencyMs": 356,
      "satisfactionRate": 96.9
    },
    {
      "date": "2026-11-16",
      "displayDate": "16 Nov",
      "activeUsers": 1866,
      "apiRequests": 7955,
      "latencyMs": 345,
      "satisfactionRate": 97.7
    },
    {
      "date": "2026-11-17",
      "displayDate": "17 Nov",
      "activeUsers": 1929,
      "apiRequests": 7430,
      "latencyMs": 344,
      "satisfactionRate": 97.7
    },
    {
      "date": "2026-11-18",
      "displayDate": "18 Nov",
      "activeUsers": 1950,
      "apiRequests": 9135,
      "latencyMs": 329,
      "satisfactionRate": 97.3
    },
    {
      "date": "2026-11-19",
      "displayDate": "19 Nov",
      "activeUsers": 1946,
      "apiRequests": 7782,
      "latencyMs": 373,
      "satisfactionRate": 97.6
    },
    {
      "date": "2026-11-20",
      "displayDate": "20 Nov",
      "activeUsers": 1967,
      "apiRequests": 7512,
      "latencyMs": 367,
      "satisfactionRate": 98.4
    },
    {
      "date": "2026-11-21",
      "displayDate": "21 Nov",
      "activeUsers": 2001,
      "apiRequests": 10263,
      "latencyMs": 325,
      "satisfactionRate": 98.0
    },
    {
      "date": "2026-11-22",
      "displayDate": "22 Nov",
      "activeUsers": 2013,
      "apiRequests": 10215,
      "latencyMs": 341,
      "satisfactionRate": 98.7
    },
    {
      "date": "2026-11-23",
      "displayDate": "23 Nov",
      "activeUsers": 2015,
      "apiRequests": 9013,
      "latencyMs": 349,
      "satisfactionRate": 98.0
    }
  ],
  "activities": [
    {
      "id": "act_001",
      "userId": "usr_002",
      "userName": "Gabriel Laurent",
      "userAvatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      "action": "a synchronisé les données multi-agents pour VibeCore AI",
      "category": "primary",
      "timestamp": "2026-11-23T16:03:03.622645+00:00",
      "relativeTime": "Il y a 8 min"
    },
    {
      "id": "act_002",
      "userId": "usr_007",
      "userName": "Arthur Fontaine",
      "userAvatar": "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
      "action": "a optimisé la latence d'inférence pour HexaScale",
      "category": "success",
      "timestamp": "2026-11-23T15:41:03.622645+00:00",
      "relativeTime": "Il y a 30 min"
    },
    {
      "id": "act_003",
      "userId": "usr_002",
      "userName": "Gabriel Laurent",
      "userAvatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      "action": "a intégré une nouvelle clé d'API pour Nordic Ventures",
      "category": "info",
      "timestamp": "2026-11-23T15:33:03.622645+00:00",
      "relativeTime": "Il y a 38 min"
    },
    {
      "id": "act_004",
      "userId": "usr_002",
      "userName": "Gabriel Laurent",
      "userAvatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      "action": "a validé le contrat d'interface pour Lille Quantum",
      "category": "info",
      "timestamp": "2026-11-23T14:29:03.622645+00:00",
      "relativeTime": "Il y a 1 h"
    },
    {
      "id": "act_005",
      "userId": "usr_002",
      "userName": "Gabriel Laurent",
      "userAvatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      "action": "a synchronisé les données multi-agents pour HexaScale",
      "category": "primary",
      "timestamp": "2026-11-23T13:18:03.622645+00:00",
      "relativeTime": "Il y a 2 h"
    },
    {
      "id": "act_006",
      "userId": "usr_004",
      "userName": "Maxime Marchal",
      "userAvatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      "action": "a validé le contrat d'interface pour Synthetix Corp",
      "category": "info",
      "timestamp": "2026-11-23T13:08:03.622645+00:00",
      "relativeTime": "Il y a 3 h"
    },
    {
      "id": "act_007",
      "userId": "usr_008",
      "userName": "Théo Simon",
      "userAvatar": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
      "action": "a intégré une nouvelle clé d'API pour OmniData",
      "category": "info",
      "timestamp": "2026-11-23T14:28:03.622645+00:00",
      "relativeTime": "Il y a 1 h"
    },
    {
      "id": "act_008",
      "userId": "usr_006",
      "userName": "Antoine Marchal",
      "userAvatar": "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
      "action": "a synchronisé les données multi-agents pour EuraTech Labs",
      "category": "primary",
      "timestamp": "2026-11-23T12:18:03.622645+00:00",
      "relativeTime": "Il y a 3 h"
    },
    {
      "id": "act_009",
      "userId": "usr_001",
      "userName": "Chloé Roux",
      "userAvatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      "action": "a validé le contrat d'interface pour OmniData",
      "category": "info",
      "timestamp": "2026-11-23T13:34:03.622645+00:00",
      "relativeTime": "Il y a 2 h"
    },
    {
      "id": "act_010",
      "userId": "usr_007",
      "userName": "Arthur Fontaine",
      "userAvatar": "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
      "action": "a optimisé la latence d'inférence pour PulseMetrics",
      "category": "success",
      "timestamp": "2026-11-23T12:05:03.622645+00:00",
      "relativeTime": "Il y a 4 h"
    },
    {
      "id": "act_011",
      "userId": "usr_005",
      "userName": "Margaux Fontaine",
      "userAvatar": "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      "action": "a optimisé la latence d'inférence pour OmniData",
      "category": "success",
      "timestamp": "2026-11-23T09:11:03.622645+00:00",
      "relativeTime": "Il y a 7 h"
    },
    {
      "id": "act_012",
      "userId": "usr_007",
      "userName": "Arthur Fontaine",
      "userAvatar": "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
      "action": "a validé le contrat d'interface pour Lille Quantum",
      "category": "info",
      "timestamp": "2026-11-23T08:30:03.622645+00:00",
      "relativeTime": "Il y a 7 h"
    }
  ],
  "items": [
    {
      "id": "item_001",
      "title": "Pipeline d'Orchestration LLM",
      "tag": "IA",
      "score": 98,
      "statusBadge": "Production",
      "authorName": "Alexandre Morel",
      "authorAvatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      "updatedAt": "2026-11-22T15:11:03.622812+00:00"
    },
    {
      "id": "item_002",
      "title": "Algorithme d'Analyse Sémantique",
      "tag": "Data",
      "score": 94,
      "statusBadge": "Actif",
      "authorName": "Arthur Fontaine",
      "authorAvatar": "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
      "updatedAt": "2026-11-22T02:11:03.622825+00:00"
    },
    {
      "id": "item_003",
      "title": "Module de Détection d'Anomalies",
      "tag": "Sécurité",
      "score": 99,
      "statusBadge": "Vérifié",
      "authorName": "Antoine Marchal",
      "authorAvatar": "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
      "updatedAt": "2026-11-22T06:11:03.622833+00:00"
    },
    {
      "id": "item_004",
      "title": "Agent de Traduction Temps Réel",
      "tag": "Multimodal",
      "score": 91,
      "statusBadge": "En cours",
      "authorName": "Alexandre Morel",
      "authorAvatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      "updatedAt": "2026-11-21T17:11:03.622839+00:00"
    },
    {
      "id": "item_005",
      "title": "Cluster de Cache Prédictif",
      "tag": "Infra",
      "score": 96,
      "statusBadge": "Optimisé",
      "authorName": "Arthur Fontaine",
      "authorAvatar": "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
      "updatedAt": "2026-11-22T19:11:03.622846+00:00"
    },
    {
      "id": "item_006",
      "title": "Générateur de Synthèse Décisionnelle",
      "tag": "Business",
      "score": 93,
      "statusBadge": "Prêt",
      "authorName": "Alexandre Morel",
      "authorAvatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      "updatedAt": "2026-11-23T01:11:03.622852+00:00"
    }
  ]
} as const;

export const SEED_USERS: SeedUser[] = SEED_DATA.users as unknown as SeedUser[];
export const SEED_METRICS: SeedMetric[] = SEED_DATA.metrics as unknown as SeedMetric[];
export const SEED_ACTIVITIES: SeedActivity[] = SEED_DATA.activities as unknown as SeedActivity[];
export const SEED_ITEMS: SeedItem[] = SEED_DATA.items as unknown as SeedItem[];
