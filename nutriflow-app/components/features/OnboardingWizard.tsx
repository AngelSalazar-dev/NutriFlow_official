'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Leaf,
  Utensils,
  Dumbbell,
  MessageCircle,
  TrendingUp,
  Crown,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
} from 'lucide-react';
import { useLang } from '@/context/LangContext';

function useL() {
  const { lang } = useLang();
  return (es: string, en: string) => (lang === 'es' ? es : en);
}

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  component: React.ElementType;
}

export function OnboardingWizard() {
  const L = useL();
  const router = useRouter();
  const { updateUser } = useAuth();
  const { success } = useToast();
  const [currentStep, setCurrentStep] = React.useState(0);
  const [isCompleting, setIsCompleting] = React.useState(false);

  const [formData, setFormData] = React.useState({
    // Step 1: Welcome
    acknowledged: false,
    // Step 2: Goal
    goal: 'lose' as 'lose' | 'maintain' | 'gain',
    // Step 3: Activity Level
    activityLevel: 'moderate' as 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active',
    // Step 4: Preferences
    notifications: true,
    weeklyReports: true,
  });

  const steps: OnboardingStep[] = [
    {
      id: 'welcome',
      title: L('¡Bienvenido a NutriFlow!', 'Welcome to NutriFlow'),
      description: L('Tu compañero inteligente para una vida más saludable', 'A few questions so your targets fit you'),
      icon: Leaf,
      component: WelcomeStep,
    },
    {
      id: 'goal',
      title: L('¿Cuál es tu objetivo principal?', 'What\'s your main goal?'),
      description: L('Esto nos ayudará a personalizar tu experiencia', 'We use it to set your calorie and macro targets'),
      icon: TrendingUp,
      component: GoalStep,
    },
    {
      id: 'activity',
      title: L('Nivel de Actividad Física', 'How active are you?'),
      description: L('Seamos honestos, esto afecta tus necesidades calóricas', 'Be honest: it changes how much you need to eat'),
      icon: Dumbbell,
      component: ActivityStep,
    },
    {
      id: 'features',
      title: L('Características Principales', 'What you can do'),
      description: L('Conoce todo lo que puedes hacer en NutriFlow', 'A quick look at NutriFlow'),
      icon: MessageCircle,
      component: FeaturesStep,
    },
    {
      id: 'complete',
      title: L('¡Todo Listo!', 'You\'re all set'),
      description: L('Estás listo para comenzar tu transformación', 'Your targets are ready'),
      icon: Check,
      component: CompleteStep,
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setIsCompleting(true);

    try {
      await updateUser({
        goal: formData.goal,
        activityLevel: formData.activityLevel,
      });

      // Mark onboarding as complete in localStorage
      localStorage.setItem('onboarding-complete', 'true');

      success(L('¡Perfil configurado exitosamente!', 'Profile saved'), L('Comienza a registrar tus comidas y ejercicios', 'Start by logging your first meal'));

      router.push('/dashboard');
    } catch (error) {
      console.error('Error completing onboarding:', error);
    } finally {
      setIsCompleting(false);
    }
  };

  const StepComponent = steps[currentStep].component;

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-sunk">
      <Card className="w-full max-w-2xl shadow-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-4 rounded-full w-fit bg-sunk">
            {React.createElement(steps[currentStep].icon, {
              className: "h-8 w-8 text-white",
            })}
          </div>
          <CardTitle className="text-2xl">{steps[currentStep].title}</CardTitle>
          <CardDescription>{steps[currentStep].description}</CardDescription>
          <div className="mt-4 space-y-2">
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-subtle">
              {L('Paso', 'Step')} {currentStep + 1} {L('de', 'of')} {steps.length}
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <StepComponent
            formData={formData}
            setFormData={setFormData}
          />

          <div className="flex justify-between mt-6 pt-6 border-t">
            {currentStep > 0 ? (
              <Button
                onClick={handleBack}
                variant="outline"
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                {L('Atrás', 'Back')}
              </Button>
            ) : (
              <div />
            )}

            {currentStep === steps.length - 1 ? (
              <Button
                onClick={handleComplete}
                disabled={isCompleting}
                className="gap-2 btn-glow"
                size="lg"
              >
                <Check className="h-4 w-4" />
                {isCompleting ? L('Configurando...', 'Saving…') : L('Comenzar Ahora', 'Get started')}
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                className="gap-2"
                size="lg"
                disabled={currentStep === 0 && !formData.acknowledged}
              >
                {L('Continuar', 'Continue')}
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Step 1: Welcome
function WelcomeStep({ formData, setFormData }: { formData: any; setFormData: any }) {
  const L = useL();
  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-3 gap-4">
        <div className="text-center p-4 rounded-lg bg-emerald-50 border border-emerald-200">
          <Utensils className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
          <p className="font-semibold text-sm">{L('Registro de Alimentos', 'Meal logging')}</p>
          <p className="text-xs text-subtle mt-1">{L('Trackea tus comidas diarias', 'Track what you eat')}</p>
        </div>
        <div className="text-center p-4 rounded-lg bg-blue-50 border border-blue-200">
          <Dumbbell className="h-8 w-8 text-blue-600 mx-auto mb-2" />
          <p className="font-semibold text-sm">{L('Módulo de Ejercicio', 'Exercise')}</p>
          <p className="text-xs text-subtle mt-1">{L('Registra tus entrenamientos', 'Log your workouts')}</p>
        </div>
        <div className="text-center p-4 rounded-lg bg-purple-50 border border-purple-200">
          <MessageCircle className="h-8 w-8 text-purple-600 mx-auto mb-2" />
          <p className="font-semibold text-sm">Chat con IA</p>
          <p className="text-xs text-subtle mt-1">{L('Asistencia 24/7', 'Answers any time')}</p>
        </div>
      </div>

      <label className="flex items-start gap-3 p-4 rounded-lg border cursor-pointer hover:bg-sunk transition-colors">
        <input
          type="checkbox"
          checked={formData.acknowledged}
          onChange={(e) => setFormData({ ...formData, acknowledged: e.target.checked })}
          className="mt-1 h-4 w-4 text-emerald-600 rounded"
        />
        <span className="text-sm text-ink-2">
          Entiendo que NutriFlow es una herramienta de seguimiento y no reemplaza el consejo médico profesional.
        </span>
      </label>
    </div>
  );
}

// Step 2: Goal
function GoalStep({ formData, setFormData }: { formData: any; setFormData: any }) {
  const L = useL();
  const goals = [
    {
      id: 'lose',
      title: L('Perder Peso', 'Lose weight'),
      description: L('Reducir grasa corporal de forma saludable', 'Reduce body fat at a steady pace'),
      icon: TrendingUp,
      color: 'from-red-500 to-orange-600',
    },
    {
      id: 'maintain',
      title: L('Mantener Peso', 'Maintain weight'),
      description: L('Consolidar hábitos saludables', 'Keep your current weight and habits'),
      icon: Leaf,
      color: 'from-emerald-500 to-teal-600',
    },
    {
      id: 'gain',
      title: L('Ganar Músculo', 'Build muscle'),
      description: L('Aumentar masa muscular y fuerza', 'Gain muscle and strength'),
      icon: Dumbbell,
      color: 'from-blue-500 to-indigo-600',
    },
  ];

  return (
    <div className="grid gap-3">
      {goals.map((goal) => (
        <button
          key={goal.id}
          onClick={() => setFormData({ ...formData, goal: goal.id })}
          className={`
            flex items-center gap-4 p-4 rounded-lg border-2 transition-all text-left
            ${formData.goal === goal.id
              ? 'border-emerald-600 bg-emerald-50 shadow-md'
              : 'border-line hover:border-subtle hover:bg-sunk'
            }
          `}
        >
          <div className={`p-3 rounded-full bg-gradient-to-br ${goal.color}`}>
            <goal.icon className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-semibold">{goal.title}</p>
            <p className="text-sm text-subtle">{goal.description}</p>
          </div>
          {formData.goal === goal.id && (
            <Check className="h-6 w-6 text-emerald-600" />
          )}
        </button>
      ))}
    </div>
  );
}

// Step 3: Activity Level
function ActivityStep({ formData, setFormData }: { formData: any; setFormData: any }) {
  const L = useL();
  const activityLevels = [
    {
      id: 'sedentary',
      title: L('Sedentario', 'Sedentary'),
      description: L('Trabajo de oficina, poco o ningún ejercicio', 'Desk job, little or no exercise'),
      multiplier: '1.2x',
    },
    {
      id: 'light',
      title: L('Ligero', 'Light'),
      description: L('Ejercicio ligero 1-3 días por semana', 'Light exercise 1–3 days a week'),
      multiplier: '1.375x',
    },
    {
      id: 'moderate',
      title: L('Moderado', 'Moderate'),
      description: L('Ejercicio moderado 3-5 días por semana', 'Moderate exercise 3–5 days a week'),
      multiplier: '1.55x',
    },
    {
      id: 'active',
      title: L('Activo', 'Active'),
      description: L('Ejercicio intenso 6-7 días por semana', 'Hard exercise 6–7 days a week'),
      multiplier: '1.725x',
    },
    {
      id: 'very_active',
      title: L('Muy Activo', 'Very active'),
      description: L('Ejercicio muy intenso o trabajo físico', 'Very hard exercise or a physical job'),
      multiplier: '1.9x',
    },
  ];

  return (
    <div className="grid gap-2">
      {activityLevels.map((level) => (
        <button
          key={level.id}
          onClick={() => setFormData({ ...formData, activityLevel: level.id })}
          className={`
            flex items-center justify-between p-4 rounded-lg border-2 transition-all
            ${formData.activityLevel === level.id
              ? 'border-emerald-600 bg-emerald-50 shadow-md'
              : 'border-line hover:border-subtle hover:bg-sunk'
            }
          `}
        >
          <div className="text-left">
            <p className="font-semibold">{level.title}</p>
            <p className="text-sm text-subtle">{level.description}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono bg-sunk px-2 py-1 rounded">
              {level.multiplier}
            </span>
            {formData.activityLevel === level.id && (
              <Check className="h-5 w-5 text-emerald-600" />
            )}
          </div>
        </button>
      ))}
    </div>
  );
}

// Step 4: Features
function FeaturesStep({ formData, setFormData }: { formData: any; setFormData: any }) {
  const L = useL();
  const features = [
    {
      icon: Utensils,
      title: L('Registro de Comidas', 'Meal logging'),
      description: L('Anota todo lo que comes y bebe. La IA puede reconocer alimentos automáticamente (Premium).', 'Log what you eat and drink. Describe a meal and the AI breaks it down for you.'),
    },
    {
      icon: Dumbbell,
      title: L('Entrenamientos', 'Workouts'),
      description: L('Registra tus ejercicios, series, repeticiones y peso. Cálculo automático de calorías quemadas.', 'Log exercises, sets, reps and weight. Calories burned are estimated for you.'),
    },
    {
      icon: MessageCircle,
      title: L('Chat con IA', 'AI Coach'),
      description: L('Haz preguntas sobre nutrición y ejercicio. 5 mensajes/día gratis, ilimitado en Premium.', 'Ask about food and training. 15 messages every 5 h on Basic, unlimited on Pro.'),
    },
    {
      icon: TrendingUp,
      title: L('Progreso', 'Progress'),
      description: L('Visualiza tu evolución con gráficos detallados. Exporta tus datos cuando quieras.', 'See your trends week by week.'),
    },
    {
      icon: Crown,
      title: L('Sin Anuncios', 'No ads'),
      description: L('Con Pro y Max usas la app sin anuncios.', 'Pro and Max have no ads.'),
    },
  ];

  return (
    <div className="grid gap-3">
      {features.map((feature, index) => (
        <div
          key={index}
          className="flex items-start gap-3 p-3 rounded-lg bg-sunk border border-line"
        >
          <feature.icon className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-sm">{feature.title}</p>
            <p className="text-xs text-subtle mt-1">{feature.description}</p>
          </div>
        </div>
      ))}

      <div className="mt-4 p-4 rounded-lg bg-blue-50 border border-blue-200">
        <p className="text-sm text-blue-800">
          💡 <strong>Tip:</strong> Puedes invitar amigos con tu código de referido y ganar Premium gratis.
        </p>
      </div>
    </div>
  );
}

// Step 5: Complete
function CompleteStep({ formData, setFormData }: { formData: any; setFormData: any }) {
  const L = useL();
  return (
    <div className="text-center space-y-6">
      <div className="mx-auto w-24 h-24 rounded-full flex items-center justify-center animate-pulse-glow bg-sunk">
        <Check className="h-12 w-12 text-white" />
      </div>

      <div className="space-y-2">
        <h3 className="text-xl font-bold">{L('¡Perfil Configurado!', 'Profile saved')}</h3>
        <p className="text-subtle">
          Tu objetivo: <strong>{formData.goal === 'lose' ? L('Perder Peso', 'Lose weight') : formData.goal === 'gain' ? L('Ganar Músculo', 'Build muscle') : L('Mantener Peso', 'Maintain weight')}</strong>
        </p>
        <p className="text-subtle">
          Nivel de actividad: <strong>{formData.activityLevel === 'sedentary' ? L('Sedentario', 'Sedentary') : formData.activityLevel === 'very_active' ? L('Muy Activo', 'Very active') : formData.activityLevel}</strong>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 text-left">
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
          <Check className="h-5 w-5 text-emerald-600 mb-2" />
          <p className="text-sm font-medium">{L('Objetivos calculados', 'Targets calculated')}</p>
          <p className="text-xs text-subtle">{L('Calorías y macros personalizados', 'Calories and macros for you')}</p>
        </div>
        <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
          <Check className="h-5 w-5 text-blue-600 mb-2" />
          <p className="text-sm font-medium">{L('Dashboard listo', 'Overview ready')}</p>
          <p className="text-xs text-subtle">{L('Comienza a registrar hoy', 'Start logging today')}</p>
        </div>
      </div>

    </div>
  );
}

export default OnboardingWizard;
