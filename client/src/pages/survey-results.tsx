import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  ArrowLeft, 
  Copy, 
  ExternalLink, 
  Users, 
  MessageSquare,
  Phone 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import type { Survey, QuestionData, Response, Contact } from "@shared/schema";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function SurveyResults() {
  const params = useParams();
  const { toast } = useToast();

  const { data: survey, isLoading: surveyLoading } = useQuery<Survey>({
    queryKey: ["/api/surveys", params.id],
  });

  const { data: questions, isLoading: questionsLoading } = useQuery<QuestionData[]>({
    queryKey: ["/api/surveys", params.id, "questions"],
  });

  const { data: responses, isLoading: responsesLoading } = useQuery<Response[]>({
    queryKey: ["/api/surveys", params.id, "responses"],
  });

  const { data: contacts, isLoading: contactsLoading } = useQuery<Contact[]>({
    queryKey: ["/api/surveys", params.id, "contacts"],
  });

  const copyPublicLink = () => {
    if (survey) {
      const fullUrl = `${window.location.origin}/s/${survey.publicUrl}`;
      navigator.clipboard.writeText(fullUrl);
      toast({
        title: "Link copiado",
        description: "El enlace público ha sido copiado al portapapeles",
      });
    }
  };

  const getQuestionStats = (question: QuestionData) => {
    if (!responses) return null;

    const answers = responses
      .map((r) => r.answers[question.id])
      .filter((a) => a !== undefined && a !== null && a !== "");

    if (["dropdown", "radio"].includes(question.type)) {
      const counts: Record<string, number> = {};
      answers.forEach((answer) => {
        const key = String(answer);
        counts[key] = (counts[key] || 0) + 1;
      });

      return {
        type: "pie",
        data: {
          labels: Object.keys(counts),
          datasets: [
            {
              data: Object.values(counts),
              backgroundColor: [
                "hsl(217, 89%, 49%)",
                "hsl(143, 51%, 44%)",
                "hsl(4, 81%, 57%)",
                "hsl(45, 93%, 58%)",
                "hsl(291, 64%, 42%)",
              ],
            },
          ],
        },
      };
    } else if (question.type === "checkbox") {
      const allOptions: string[] = [];
      answers.forEach((answer) => {
        if (Array.isArray(answer)) {
          allOptions.push(...answer);
        }
      });

      const counts: Record<string, number> = {};
      allOptions.forEach((option) => {
        counts[option] = (counts[option] || 0) + 1;
      });

      return {
        type: "bar",
        data: {
          labels: Object.keys(counts),
          datasets: [
            {
              label: "Respuestas",
              data: Object.values(counts),
              backgroundColor: "hsl(217, 89%, 49%)",
            },
          ],
        },
      };
    }

    return null;
  };

  const isLoading = surveyLoading || questionsLoading || responsesLoading || contactsLoading;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="text-center py-12">
            <h3 className="text-lg font-medium mb-2">Encuesta no encontrada</h3>
            <Button asChild variant="outline">
              <Link href="/surveys">Volver a Encuestas</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/surveys">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-foreground">{survey.title}</h1>
          <p className="text-muted-foreground mt-1">
            {survey.description || "Sin descripción"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={copyPublicLink} data-testid="button-copy-link">
            <Copy className="h-4 w-4 mr-2" />
            Copiar Link
          </Button>
          <Button variant="outline" asChild>
            <a
              href={`/s/${survey.publicUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="button-open-public"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Ver Pública
            </a>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total de Respuestas
            </CardTitle>
            <div className="p-2 rounded-full bg-primary/10">
              <MessageSquare className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-responses">
              {responses?.length || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Contactos Capturados
            </CardTitle>
            <div className="p-2 rounded-full bg-secondary/10">
              <Users className="h-5 w-5 text-secondary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-contacts">
              {contacts?.length || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Estado
            </CardTitle>
            <div className="p-2 rounded-full bg-muted">
              <Phone className="h-5 w-5 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            {survey.isActive ? (
              <Badge variant="default" className="bg-secondary">Activa</Badge>
            ) : (
              <Badge variant="secondary">Inactiva</Badge>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="analytics" className="space-y-4">
        <TabsList>
          <TabsTrigger value="analytics">Análisis</TabsTrigger>
          <TabsTrigger value="responses">Respuestas</TabsTrigger>
          <TabsTrigger value="contacts">Contactos</TabsTrigger>
        </TabsList>

        <TabsContent value="analytics" className="space-y-4">
          {!questions || questions.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-muted-foreground">No hay preguntas en esta encuesta</p>
              </CardContent>
            </Card>
          ) : !responses || responses.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No hay respuestas aún</h3>
                <p className="text-muted-foreground">
                  Comparte el enlace de tu encuesta para comenzar a recibir respuestas
                </p>
              </CardContent>
            </Card>
          ) : (
            questions.map((question) => {
              const stats = getQuestionStats(question);
              return (
                <Card key={question.id}>
                  <CardHeader>
                    <CardTitle className="text-base">{question.question}</CardTitle>
                    <CardDescription>
                      {question.required ? "Obligatoria" : "Opcional"} • Tipo:{" "}
                      {question.type}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {stats ? (
                      <div className="h-64">
                        {stats.type === "pie" ? (
                          <Pie
                            data={stats.data}
                            options={{ responsive: true, maintainAspectRatio: false }}
                          />
                        ) : (
                          <Bar
                            data={stats.data}
                            options={{ responsive: true, maintainAspectRatio: false }}
                          />
                        )}
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">
                        {responses.length} respuesta(s) de texto
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="responses" className="space-y-4">
          {!responses || responses.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-muted-foreground">No hay respuestas aún</p>
              </CardContent>
            </Card>
          ) : (
            responses.map((response, idx) => (
              <Card key={response.id}>
                <CardHeader>
                  <CardTitle className="text-base">
                    Respuesta #{idx + 1}
                  </CardTitle>
                  <CardDescription>
                    {new Date(response.submittedAt).toLocaleString("es-ES")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {questions?.map((question) => (
                    <div key={question.id} className="space-y-1">
                      <p className="font-medium text-sm">{question.question}</p>
                      <p className="text-sm text-muted-foreground">
                        {response.answers[question.id]
                          ? Array.isArray(response.answers[question.id])
                            ? response.answers[question.id].join(", ")
                            : String(response.answers[question.id])
                          : "Sin respuesta"}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="contacts" className="space-y-4">
          {!contacts || contacts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No hay contactos</h3>
                <p className="text-muted-foreground">
                  Los contactos capturados aparecerán aquí
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Contactos Capturados</CardTitle>
                <CardDescription>
                  Lista de contactos que dejaron su información
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {contacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`contact-${contact.id}`}
                    >
                      <div className="flex-1">
                        <p className="font-medium">
                          {contact.name || "Anónimo"}
                        </p>
                        {contact.whatsappNumber && (
                          <p className="text-sm text-muted-foreground">
                            {contact.whatsappNumber}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(contact.submittedAt).toLocaleString("es-ES")}
                        </p>
                      </div>
                      {contact.whatsappNumber && (
                        <Badge variant={contact.isWhatsappVerified ? "default" : "secondary"}>
                          {contact.isWhatsappVerified ? "Verificado" : "Sin verificar"}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
