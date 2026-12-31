import { demoOtp } from '../../core/config';
import { isValidGst, isValidIfsc, isValidMobile } from '../../core/parse';
import type { Lang } from '../../l10n';
import type { Db, Deps } from '../localRepository';
import { RepoError } from '../localRepository';
import type { Area, Grade, Photo, Role, User, VehicleType } from '../models';
import { addNotif, mustUser } from './helpers';

export type SignupDetails = {
  name: string;
  company: string;
  phone: string;
  language: Lang;
  area: Area;
  address?: string;
  gst?: string;
  licence?: string;
  vehicle?: { type: VehicleType; number: string };
  materials?: Grade[];
  bank: { holder: string; account: string; ifsc: string };
  documents: Photo[];
};

export function userActions(db: Db, deps: Deps) {
  return {
    requestLogin(phone: string): { known: boolean } {
      const clean = phone.replace(/\s+/g, '');
      if (!isValidMobile(clean)) throw new RepoError('badMobile');
      const known = db.get().users.some((u) => u.phone === clean);
      return { known };
    },

    login(phone: string, otp: string): { userId: string | null } {
      const clean = phone.replace(/\s+/g, '');
      if (!isValidMobile(clean)) throw new RepoError('badMobile');
      if (otp.trim() !== demoOtp) throw new RepoError('wrongOtp');
      const user = db.get().users.find((u) => u.phone === clean);
      return { userId: user ? user.id : null };
    },

    signup(role: Role, details: SignupDetails): User {
      const cleanPhone = details.phone.replace(/\s+/g, '');
      if (!isValidMobile(cleanPhone)) throw new RepoError('badMobile');
      if (details.gst && !isValidGst(details.gst)) throw new RepoError('badGst');
      if (!isValidIfsc(details.bank.ifsc)) throw new RepoError('badIfsc');

      return db.update((s) => {
        if (s.users.some((u) => u.phone === cleanPhone)) {
          throw new RepoError('phoneTaken');
        }
        const user: User = {
          id: `user-${role}-${deps.now()}-${s.users.length + 1}`,
          role,
          name: details.name.trim(),
          company: details.company.trim() || details.name.trim(),
          phone: cleanPhone,
          language: details.language,
          status: 'pending',
          area: details.area,
          address: details.address?.trim(),
          gst: details.gst?.trim().toUpperCase(),
          licence: details.licence?.trim(),
          vehicle: details.vehicle,
          materials: details.materials,
          bank: {
            holder: details.bank.holder.trim(),
            account: details.bank.account.trim(),
            ifsc: details.bank.ifsc.trim().toUpperCase(),
          },
          documents: details.documents,
          skippedOrderIds: [],
          pendingFeePaise: 0,
        };
        s.users.push(user);
        return user;
      });
    },

    decideUser(adminId: string, userId: string, approve: boolean, reason?: string): void {
      db.update((s) => {
        mustUser(s, adminId, 'admin');
        const target = mustUser(s, userId);
        target.status = approve ? 'approved' : 'rejected';
        target.rejectReason = approve ? undefined : reason?.trim() || 'Details incomplete';
        addNotif(
          s,
          target.id,
          approve ? 'notif.accountApproved' : 'notif.accountRejected',
          {},
          approve ? `/${target.role}` : '/waiting',
          deps.now(),
        );
      });
    },

    setUserLanguage(userId: string, lang: Lang): void {
      db.update((s) => {
        const user = mustUser(s, userId);
        user.language = lang;
      });
    },

    markRead(userId: string, notificationId: string): void {
      db.update((s) => {
        mustUser(s, userId);
        const n = s.notifications.find((item) => item.id === notificationId && item.userId === userId);
        if (n) n.read = true;
      });
    },
  };
}
