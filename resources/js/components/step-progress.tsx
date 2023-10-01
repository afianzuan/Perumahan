import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Step {
    id: number;
    title: string;
    description: string;
}

interface StepProgressProps {
    steps: Step[];
    currentStep: number;
    className?: string;
}

export default function StepProgress({ steps, currentStep, className }: StepProgressProps) {
    return (
        <div className={cn('w-full', className)}>
            <div className="flex items-stretch justify-between">
                {steps.map((step, index) => (
                    <div key={step.id} className="flex flex-1 flex-col items-center relative">
                        {/* Step Icon */}
                        <div className="relative flex flex-col items-center w-full justify-center">
                            <div className="flex items-center w-full justify-center">
                                {/* Garis sebelah kiri */}
                                {index > 0 && (
                                    <div
                                        className={cn(
                                            'absolute left-0 top-1/2 -translate-y-1/2 w-1/2 h-0.5',
                                            index <= currentStep
                                                ? 'bg-primary'
                                                : 'bg-muted-foreground/30'
                                        )}
                                        style={{ zIndex: 1 }}
                                    />
                                )}
                                {/* Step Icon */}
                                <div
                                    className={cn(
                                        'flex items-center justify-center w-8 h-8 rounded-full border-2 text-sm font-medium z-10',
                                        index < currentStep
                                            ? 'bg-primary border-primary text-primary-foreground'
                                            : index === currentStep
                                                ? 'border-primary text-primary'
                                                : 'border-muted-foreground/30 text-muted-foreground'
                                    )}
                                >
                                    {index < currentStep ? (
                                        <Check className="w-4 h-4" />
                                    ) : (
                                        step.id
                                    )}
                                </div>
                                {/* Garis sebelah kanan */}
                                {index < steps.length - 1 && (
                                    <div
                                        className={cn(
                                            'absolute right-0 top-1/2 -translate-y-1/2 w-1/2 h-0.5',
                                            index < currentStep
                                                ? 'bg-primary'
                                                : 'bg-muted-foreground/30'
                                        )}
                                        style={{ zIndex: 1 }}
                                    />
                                )}
                            </div>
                        </div>
                        {/* Title & Desc */}
                        <div className="flex-1 flex flex-col justify-center mt-2 text-center">
                            <p className={cn(
                                'text-sm font-medium',
                                index <= currentStep ? 'text-foreground' : 'text-muted-foreground'
                            )}>
                                {step.title}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                                {step.description}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
