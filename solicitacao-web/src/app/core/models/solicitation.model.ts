import { SolicitationStatus, ServiceType, Priority } from './enums';

export interface Solicitation {
  id: string;
  clientId: string;
  status: SolicitationStatus;
  currentStep: number;

  // Step 1
  serviceType: ServiceType;
  title: string;
  description: string;

  // Step 2
  cep: string;
  number: string;
  complement: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;

  // Step 3
  priority: Priority;
  preferredDate: string;
  estimatedValue: number;
  termsAccepted: boolean;

  // Auditoria
  createdAt: string;
  updatedAt: string;
  submittedAt: string;
  analyzedAt: string;
  analyzedBy: string;
  analysisComment: string;
}

export interface SolicitationStep1Request {
  serviceType: ServiceType;
  title: string;
  description: string;
}

export interface SolicitationStep2Request {
  cep: string;
  number: string;
  complement?: string;
  street?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
}

export interface SolicitationStep3Request {
  priority: Priority;
  preferredDate: string;
  estimatedValue: number;
  termsAccepted: boolean;
}

export interface SolicitationListResponse {
  id: string;
  clientId: string;
  clientName: string;
  status: SolicitationStatus;
  currentStep: number;
  serviceType: ServiceType;
  title: string;
  city: string;
  state: string;
  priority: Priority;
  createdAt: string;
  submittedAt: string;
}
