export type Company = {
  legalName: string;
  phone: string;
  whatsapp: string;
  supportEmail: string;
  careersEmail: string;
  address: string;
  hours: string;
  team: { name: string; role: string; line: string; photo?: string }[];
};

export const company: Company = {
  legalName: '',
  phone: '',
  whatsapp: '',
  supportEmail: '',
  careersEmail: '',
  address: '',
  hours: '',
  team: [],
};

export function hasContactInfo(c: Company = company): boolean {
  return Boolean(c.phone || c.supportEmail);
}
