import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, ClipboardList } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { parsePhoneNumber, isValidPhoneNumber } from "libphonenumber-js";
import type { Survey, QuestionData } from "@shared/schema";

export default function PublicSurvey() {
  const params = useParams();
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [submitted, setSubmitted] = useState(false);
  const [contactName, setContactName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [showContactForm, setShowContactForm] = useState(false);

  const { data: survey, isLoading: surveyLoading } = useQuery<Survey>({
    queryKey: [`/api/public/surveys/${params.publicUrl}`],
  });

  const { data: questions, isLoading: questionsLoading } = useQuery<QuestionData[]>({
    queryKey: [`/api/public/surveys/${params.publicUrl}/questions`],
    enabled: !!survey,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const contact = showContactForm && (contactName || whatsappNumber)
        ? {
            name: contactName || undefined,
            whatsappNumber: whatsappNumber || undefined,
          }
        : undefined;

      return apiRequest("POST", `/api/public/surveys/${params.publicUrl}/responses`, {
        answers,
        contact,
      });
    },
    onSuccess: () => {
      setSubmitted(true);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required questions
    const missingRequired = questions?.some(
      (q) => q.required && !answers[q.id]
    );

    if (missingRequired) {
      alert("Por favor responde todas las preguntas obligatorias");
      return;
    }

    submitMutation.mutate();
  };

  const updateAnswer = (questionId: string, value: any) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const toggleCheckbox = (questionId: string, option: string) => {
    const current = answers[questionId] || [];
    const updated = current.includes(option)
      ? current.filter((o: string) => o !== option)
      : [...current, option];
    updateAnswer(questionId, updated);
  };

  const isLoading = surveyLoading || questionsLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Cargando encuesta...</p>
        </div>
      </div>
    );
  }

  if (!survey || !survey.isActive) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="text-center py-12">
            <h3 className="text-lg font-medium mb-2">Encuesta no disponible</h3>
            <p className="text-muted-foreground">
              Esta encuesta no está activa o no existe
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary/10 mb-4">
              <CheckCircle2 className="w-8 h-8 text-secondary" />
            </div>
            <h3 className="text-2xl font-bold mb-2">¡Gracias por tu respuesta!</h3>
            <p className="text-muted-foreground">
              Tu respuesta ha sido registrada exitosamente.
              {showContactForm && whatsappNumber && (
                <> Te contactaremos pronto a través de WhatsApp.</>
              )}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <ClipboardList className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">{survey.title}</h1>
          {survey.description && (
            <p className="text-muted-foreground">{survey.description}</p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {questions?.map((question, index) => (
            <Card key={question.id} data-testid={`question-${index}`}>
              <CardHeader>
                <CardTitle className="text-lg flex items-start gap-2">
                  <span>{question.question}</span>
                  {question.required && (
                    <Badge variant="destructive" className="ml-auto">
                      Obligatoria
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {question.type === "text" && (
                  <Input
                    value={answers[question.id] || ""}
                    onChange={(e) => updateAnswer(question.id, e.target.value)}
                    placeholder="Tu respuesta..."
                    required={question.required}
                    data-testid={`input-answer-${index}`}
                  />
                )}

                {question.type === "number" && (
                  <Input
                    type="number"
                    value={answers[question.id] || ""}
                    onChange={(e) => updateAnswer(question.id, e.target.value)}
                    placeholder="Tu respuesta..."
                    required={question.required}
                    data-testid={`input-answer-${index}`}
                  />
                )}

                {question.type === "textarea" && (
                  <Textarea
                    value={answers[question.id] || ""}
                    onChange={(e) => updateAnswer(question.id, e.target.value)}
                    placeholder="Tu respuesta..."
                    rows={4}
                    required={question.required}
                    data-testid={`input-answer-${index}`}
                  />
                )}

                {question.type === "dropdown" && (
                  <Select
                    value={answers[question.id] || ""}
                    onValueChange={(value) => updateAnswer(question.id, value)}
                    required={question.required}
                  >
                    <SelectTrigger data-testid={`select-answer-${index}`}>
                      <SelectValue placeholder="Selecciona una opción" />
                    </SelectTrigger>
                    <SelectContent>
                      {question.options?.map((option, optIdx) => (
                        <SelectItem key={optIdx} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {question.type === "radio" && (
                  <RadioGroup
                    value={answers[question.id] || ""}
                    onValueChange={(value) => updateAnswer(question.id, value)}
                    required={question.required}
                  >
                    {question.options?.map((option, optIdx) => (
                      <div key={optIdx} className="flex items-center space-x-2">
                        <RadioGroupItem
                          value={option}
                          id={`${question.id}-${optIdx}`}
                          data-testid={`radio-${index}-${optIdx}`}
                        />
                        <Label
                          htmlFor={`${question.id}-${optIdx}`}
                          className="cursor-pointer"
                        >
                          {option}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                )}

                {question.type === "checkbox" && (
                  <div className="space-y-3">
                    {question.options?.map((option, optIdx) => (
                      <div key={optIdx} className="flex items-center space-x-2">
                        <Checkbox
                          id={`${question.id}-${optIdx}`}
                          checked={(answers[question.id] || []).includes(option)}
                          onCheckedChange={() => toggleCheckbox(question.id, option)}
                          data-testid={`checkbox-${index}-${optIdx}`}
                        />
                        <Label
                          htmlFor={`${question.id}-${optIdx}`}
                          className="cursor-pointer"
                        >
                          {option}
                        </Label>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          <Card>
            <CardHeader>
              <CardTitle>Información de Contacto (Opcional)</CardTitle>
              <CardDescription>
                Déjanos tus datos si deseas recibir información sobre esta encuesta
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Nombre</Label>
                <Input
                  id="contact-name"
                  value={contactName}
                  onChange={(e) => {
                    setContactName(e.target.value);
                    setShowContactForm(true);
                  }}
                  placeholder="Tu nombre"
                  data-testid="input-contact-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="whatsapp">Número de WhatsApp</Label>
                <Input
                  id="whatsapp"
                  value={whatsappNumber}
                  onChange={(e) => {
                    setWhatsappNumber(e.target.value);
                    setShowContactForm(true);
                  }}
                  placeholder="+52 123 456 7890"
                  data-testid="input-whatsapp"
                />
                {whatsappNumber && (
                  <p className="text-xs text-muted-foreground">
                    {isValidPhoneNumber(whatsappNumber)
                      ? "✓ Formato válido - podrás recibir notificaciones"
                      : "⚠ Verifica el formato del número (incluye código de país)"}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button
              type="submit"
              size="lg"
              disabled={submitMutation.isPending}
              data-testid="button-submit-survey"
            >
              {submitMutation.isPending ? "Enviando..." : "Enviar Respuestas"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
