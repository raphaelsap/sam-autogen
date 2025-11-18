export type DetectedSystem = {
  id: string;
  name: string;
  category: "ERP" | "CRM" | "IoT" | "Data" | "Support" | "Other";
};

export type Priority = {
  id: string;
  label: string;
  description: string;
};

export type IOType = "messages" | "video" | "audio" | "documents" | "images" | "data";

export type Agent = {
  id: string;
  displayName: string;
  mission: string;
  systems: string[];
  inboundTopics: string[];
  outboundTopics: string[];
  exampleUseCase: string;
  inputTypes: IOType[];
  outputTypes: IOType[];
};
