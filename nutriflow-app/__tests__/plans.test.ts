import t from '@/lib/translations';
import { SUBSCRIPTION_PLANS } from '@/config/constants';

describe('plan naming', () => {
  it('shows Basic/Pro/Max in English and Spanish', () => {
    for (const l of ['en', 'es'] as const) {
      const tr = t[l]!;
      expect([tr.sub_plan_free_name, tr.sub_plan_premium_name, tr.sub_plan_pro_name]).toEqual(['Basic', 'Pro', 'Max']);
    }
    expect(Object.values(SUBSCRIPTION_PLANS).map(p => p.name)).toEqual(['Basic', 'Pro', 'Max']);
  });

  it('never labels a plan Free/Gratis or with the old names', () => {
    for (const l of ['en', 'es'] as const) {
      const tr = t[l]!;
      const labels = [tr.sub_free, tr.sub_premium, tr.sub_pro, tr.sub_plan_free_name, tr.sub_plan_premium_name, tr.sub_plan_pro_name];
      for (const label of labels) expect(label).not.toMatch(/Free|Gratis|Gratuito|Elite|Essential|Esencial|Maximum|Máximo/);
    }
  });

  it('describes the real Basic coach quota', () => {
    expect(t.en!.sub_feature_chat_limit).toBe('15 coach messages every 5 h');
    expect(t.es!.sub_feature_chat_limit).toBe('15 mensajes al coach cada 5 h');
  });
});
