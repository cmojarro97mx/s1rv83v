import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  PlusCircle, 
  Trash2, 
  GripVertical, 
  Type, 
  Hash, 
  ChevronDown, 
  CheckSquare, 
  Circle,
  AlignLeft,
  Save,
  X
} from "lucide-react";
import type { Survey, QuestionData, QuestionType } from "@shared/schema";

const questionTypeIcons: Record<QuestionType, any> = {
  text: Type,
  number: Hash,
  dropdown: ChevronDown,
  checkbox: CheckSquare,
  radio: Circle,
  textarea: AlignLeft,
};

const questionTypeLabels: Record<QuestionType, string> = {
  text: "Texto Corto",
  number: "Número",
  dropdown: "Selección",
  checkbox: "Casillas",
  radio: "Opción Múltiple",
  textarea: "Texto Largo",
};

interface QuestionFormData {
  id: string;
  type: QuestionType;
  question: string;
  required: boolean;
  options?: string[];
  order: number;
}

const surveySchema = z.object({
  title: z.string().min(1, "El título es requerido"),
  description: z.string().optional(),
  isActive: z.boolean(),
});

type SurveyFormData = z.infer<typeof surveySchema>;

export default function SurveyBuilder() {
  const params = useParams();
  const isEditing = !!params.id && params.id !== "new";
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [questions, setQuestions] = useState<QuestionFormData[]>([]);

  const { data: survey, isLoading } = useQuery<Survey>({
    queryKey: ["/api/surveys", params.id],
    enabled: isEditing,
  });

  const { data: existingQuestions } = useQuery<QuestionData[]>({
    queryKey: ["/api/surveys", params.id, "questions"],
    enabled: isEditing,
  });

  const form = useForm<SurveyFormData>({
    resolver: zodResolver(surveySchema),
    defaultValues: {
      title: "",
      description: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (survey) {
      form.reset({
        title: survey.title,
        description: survey.description || "",
        isActive: survey.isActive,
      });
    }
  }, [survey, form]);

  useEffect(() => {
    if (existingQuestions && existingQuestions.length > 0) {
      setQuestions(
        existingQuestions.map((q) => ({
          id: q.id,
          type: q.type as QuestionType,
          question: q.question,
          required: q.required,
          options: q.options || undefined,
          order: q.order,
        }))
      );
    }
  }, [existingQuestions]);

  const saveMutation = useMutation({
    mutationFn: async (data: SurveyFormData) => {
      const payload = {
        ...data,
        userId: "current-user",
        questions: questions.map((q, idx) => ({
          type: q.type,
          question: q.question,
          required: q.required,
          options: q.options,
          order: idx,
        })),
      };

      if (isEditing) {
        return apiRequest("PUT", `/api/surveys/${params.id}`, payload);
      } else {
        return apiRequest("POST", "/api/surveys", payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/surveys"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: isEditing ? "Encuesta actualizada" : "Encuesta creada",
        description: "La encuesta ha sido guardada exitosamente",
      });
      setLocation("/surveys");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo guardar la encuesta",
        variant: "destructive",
      });
    },
  });

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: `temp-${Date.now()}`,
        type: "text",
        question: "",
        required: false,
        order: questions.length,
      },
    ]);
  };

  const updateQuestion = (index: number, updates: Partial<QuestionFormData>) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], ...updates };

    // Clear options if type doesn't support them
    if (
      updates.type &&
      !["dropdown", "checkbox", "radio"].includes(updates.type)
    ) {
      updated[index].options = undefined;
    } else if (
      updates.type &&
      ["dropdown", "checkbox", "radio"].includes(updates.type) &&
      !updated[index].options
    ) {
      updated[index].options = [""];
    }

    setQuestions(updated);
  };

  const deleteQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
    const updated = [...questions];
    if (updated[questionIndex].options) {
      updated[questionIndex].options![optionIndex] = value;
      setQuestions(updated);
    }
  };

  const addOption = (questionIndex: number) => {
    const updated = [...questions];
    if (updated[questionIndex].options) {
      updated[questionIndex].options!.push("");
    } else {
      updated[questionIndex].options = [""];
    }
    setQuestions(updated);
  };

  const deleteOption = (questionIndex: number, optionIndex: number) => {
    const updated = [...questions];
    if (updated[questionIndex].options && updated[questionIndex].options!.length > 1) {
      updated[questionIndex].options!.splice(optionIndex, 1);
      setQuestions(updated);
    }
  };

  const onSubmit = (data: SurveyFormData) => {
    if (questions.length === 0) {
      toast({
        title: "Error",
        description: "Debes agregar al menos una pregunta",
        variant: "destructive",
      });
      return;
    }

    const hasEmptyQuestions = questions.some((q) => !q.question.trim());
    if (hasEmptyQuestions) {
      toast({
        title: "Error",
        description: "Todas las preguntas deben tener texto",
        variant: "destructive",
      });
      return;
    }

    saveMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-32 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isEditing ? "Editar Encuesta" : "Nueva Encuesta"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isEditing ? "Modifica tu encuesta" : "Crea una nueva encuesta personalizada"}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => setLocation("/surveys")}
          data-testid="button-cancel"
        >
          <X className="h-4 w-4 mr-2" />
          Cancelar
        </Button>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Información Básica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título de la Encuesta *</Label>
              <Input
                id="title"
                {...form.register("title")}
                placeholder="Ej: Encuesta de Satisfacción 2024"
                data-testid="input-survey-title"
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.title.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción (Opcional)</Label>
              <Textarea
                id="description"
                {...form.register("description")}
                placeholder="Describe el propósito de tu encuesta..."
                rows={3}
                data-testid="input-survey-description"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="isActive">Estado de la Encuesta</Label>
                <p className="text-sm text-muted-foreground">
                  Las encuestas activas pueden recibir respuestas
                </p>
              </div>
              <Switch
                id="isActive"
                checked={form.watch("isActive")}
                onCheckedChange={(checked) => form.setValue("isActive", checked)}
                data-testid="switch-survey-active"
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Preguntas</h2>
            <Button
              type="button"
              onClick={addQuestion}
              variant="outline"
              data-testid="button-add-question"
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              Agregar Pregunta
            </Button>
          </div>

          {questions.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <AlignLeft className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No hay preguntas</h3>
                <p className="text-muted-foreground mb-4">
                  Agrega preguntas para construir tu encuesta
                </p>
                <Button type="button" onClick={addQuestion} variant="default">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Agregar Primera Pregunta
                </Button>
              </CardContent>
            </Card>
          ) : (
            questions.map((question, index) => {
              const Icon = questionTypeIcons[question.type];
              const requiresOptions = ["dropdown", "checkbox", "radio"].includes(
                question.type
              );

              return (
                <Card key={question.id} className="relative" data-testid={`question-${index}`}>
                  <CardHeader className="pb-4">
                    <div className="flex items-start gap-3">
                      <GripVertical className="h-5 w-5 text-muted-foreground mt-1 flex-shrink-0" />
                      <div className="flex-1 space-y-4">
                        <div className="flex items-start gap-3">
                          <div className="flex-1 space-y-2">
                            <Label>Tipo de Pregunta</Label>
                            <Select
                              value={question.type}
                              onValueChange={(value: QuestionType) =>
                                updateQuestion(index, { type: value })
                              }
                            >
                              <SelectTrigger data-testid={`select-question-type-${index}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {(Object.keys(questionTypeIcons) as QuestionType[]).map(
                                  (type) => {
                                    const TypeIcon = questionTypeIcons[type];
                                    return (
                                      <SelectItem key={type} value={type}>
                                        <div className="flex items-center gap-2">
                                          <TypeIcon className="h-4 w-4" />
                                          {questionTypeLabels[type]}
                                        </div>
                                      </SelectItem>
                                    );
                                  }
                                )}
                              </SelectContent>
                            </Select>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteQuestion(index)}
                            className="text-destructive mt-7"
                            data-testid={`button-delete-question-${index}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="space-y-2">
                          <Label>Pregunta *</Label>
                          <Input
                            value={question.question}
                            onChange={(e) =>
                              updateQuestion(index, { question: e.target.value })
                            }
                            placeholder="Escribe tu pregunta aquí..."
                            data-testid={`input-question-text-${index}`}
                          />
                        </div>

                        {requiresOptions && (
                          <div className="space-y-3">
                            <Label>Opciones</Label>
                            {question.options?.map((option, optionIndex) => (
                              <div key={optionIndex} className="flex items-center gap-2">
                                <Input
                                  value={option}
                                  onChange={(e) =>
                                    updateOption(index, optionIndex, e.target.value)
                                  }
                                  placeholder={`Opción ${optionIndex + 1}`}
                                  data-testid={`input-option-${index}-${optionIndex}`}
                                />
                                {(question.options?.length || 0) > 1 && (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => deleteOption(index, optionIndex)}
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            ))}
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => addOption(index)}
                              data-testid={`button-add-option-${index}`}
                            >
                              <PlusCircle className="h-3 w-3 mr-2" />
                              Agregar Opción
                            </Button>
                          </div>
                        )}

                        <div className="flex items-center space-x-2">
                          <Switch
                            id={`required-${index}`}
                            checked={question.required}
                            onCheckedChange={(checked) =>
                              updateQuestion(index, { required: checked })
                            }
                            data-testid={`switch-required-${index}`}
                          />
                          <Label htmlFor={`required-${index}`} className="cursor-pointer">
                            Pregunta obligatoria
                          </Label>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => setLocation("/surveys")}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={saveMutation.isPending}
            data-testid="button-save-survey"
          >
            <Save className="h-4 w-4 mr-2" />
            {saveMutation.isPending
              ? "Guardando..."
              : isEditing
              ? "Actualizar Encuesta"
              : "Crear Encuesta"}
          </Button>
        </div>
      </form>
    </div>
  );
}
