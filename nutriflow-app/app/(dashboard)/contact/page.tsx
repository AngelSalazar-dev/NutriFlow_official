'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { T } from '@/components/ui/T';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, MessageSquare, Phone, MapPin } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { useLang } from '@/context/LangContext';

export default function ContactPage() {
  const { tr } = useLang();
  const { success, error } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simular envío (en producción, enviar a API)
    setTimeout(() => {
      success('Mensaje enviado', 'Te responderemos pronto');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setIsSubmitting(false);
    }, 1000);
  };

  return (
          <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-ink mb-4">
            Contáctanos
          </h1>
          <p className="text-lg text-subtle">
            ¿Tienes preguntas? Estamos aquí para ayudarte
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Información de Contacto */}
          <Card className="border-line">
            <CardHeader>
              <CardTitle className="text-ink"><T es="Información" en="Contact details" /></CardTitle>
              <CardDescription className="text-subtle">
                Otras formas de contactarnos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-emerald-100">
                  <Mail className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-ink">Email</h3>
                  <p className="text-subtle">soporte@nutriflow.app</p>
                  <p className="text-sm text-subtle">Respondemos en 24-48 horas</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-blue-100">
                  <MessageSquare className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-ink">Chat en Vivo</h3>
                  <p className="text-subtle">Disponible 9am - 6pm EST</p>
                  <p className="text-sm text-subtle">Tiempo de espera: ~2 min</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-purple-100">
                  <Phone className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-ink"><T es="Teléfono" en="Phone" /></h3>
                  <p className="text-subtle">+1 (555) 123-4567</p>
                  <p className="text-sm text-subtle">Lun - Vie, 9am - 5pm EST</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-amber-100">
                  <MapPin className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-ink">Oficinas</h3>
                  <p className="text-subtle">Miami, FL, USA</p>
                  <p className="text-sm text-subtle">Visitas con cita previa</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Formulario de Contacto */}
          <Card className="border-line">
            <CardHeader>
              <CardTitle className="text-ink"><T es="Envíanos un Mensaje" en="Send us a message" /></CardTitle>
              <CardDescription className="text-subtle">
                Completa el formulario y te responderemos pronto
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-ink-2">Nombre</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Tu nombre"
                    required
                    className="bg-white border-line text-ink"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-ink-2">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="tu@email.com"
                    required
                    className="bg-white border-line text-ink"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject" className="text-ink-2">Asunto</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="¿En qué podemos ayudarte?"
                    required
                    className="bg-white border-line text-ink"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-ink-2">Mensaje</Label>
                  <textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Cuéntanos más..."
                    rows={4}
                    required
                    className="flex w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full hover: hover: bg-sunk"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Enviando...' : 'Enviar Mensaje'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <Card className="border-line">
          <CardHeader>
            <CardTitle className="text-ink">Preguntas Frecuentes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-ink"><T es="¿Cuánto tardan en responder?" en="How fast do you reply?" /></h3>
              <p className="text-subtle">
                Generalmente respondemos dentro de 24-48 horas hábiles. Para soporte premium, el tiempo de respuesta es prioritario.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-ink"><T es="¿Puedo cancelar mi suscripción?" en="Can I cancel my subscription?" /></h3>
              <p className="text-subtle">
                Sí, puedes cancelar en cualquier momento desde tu perfil. Mantendrás acceso hasta el final de tu período de facturación.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-ink"><T es="¿Ofrecen reembolsos?" en="Do you offer refunds?" /></h3>
              <p className="text-subtle">
                Ofrecemos garantía de devolución de 14 días para el plan {tr('sub_plan_pro_name')}. Para otros planes, contacta a soporte.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
  );
}
