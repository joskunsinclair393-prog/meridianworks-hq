export type ClinicType = "dental" | "medspa" | "other";

export interface TaskGroup {
  title: string;
  items: string[];
}

export interface ClinicResult {
  profile: {
    name: string;
    type: ClinicType;
    typeLabel: string;
    city: string;
    size: string;
    hours: string;
    services: string[];
    tagline: string;
  };
  taskGroups: TaskGroup[];
}
