/** Converts between the API's trainer object and the form's values. */

export const emptyTrainer = {
  trainerCode: '',
  name: '',
  email: '',
  phone: '',
  role: 'tasker',
  status: 'greenlite_verified',
  linkedinId: '',
  referralName: '',
  greenlite: { email: '', password: '' },
  hirepower: { email: '', password: '' },
  description: '',
  optional1: '',
  optional2: '',
};

/** On edit, passwords start empty: leaving them empty keeps the saved password. */
export function trainerToFormValues(trainer) {
  return {
    trainerCode: trainer.trainerCode,
    name: trainer.name,
    email: trainer.email,
    phone: trainer.phone,
    role: trainer.role,
    status: trainer.status,
    linkedinId: trainer.linkedinId ?? '',
    referralName: trainer.referralName ?? '',
    greenlite: { email: trainer.greenlite?.email ?? '', password: '' },
    hirepower: { email: trainer.hirepower?.email ?? '', password: '' },
    description: trainer.description ?? '',
    optional1: trainer.optional1 ?? '',
    optional2: trainer.optional2 ?? '',
  };
}

/** Starts the trainer form from a lead's details (lead -> trainer conversion). */
export function leadToFormValues(lead) {
  return {
    ...emptyTrainer,
    name: lead.name,
    email: lead.email,
    phone: lead.phone ?? '',
    linkedinId: lead.linkedinId ?? '',
    referralName: lead.referralName ?? '',
  };
}
