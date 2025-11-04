import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, MessageSquare, TrendingUp, ClipboardList } from "lucide-react";
import type { Survey } from "@shared/schema";

interface PublicSurveyStats {
  survey: Survey;
  responseCount: number;
  contactCount: number;
}

export default function PublicResults() {
  const { data: results, isLoading } = useQuery<PublicSurveyStats[]>({
    queryKey: ["/api/public/results"],
  });

  const totalResponses = results?.reduce((acc, r) => acc + r.responseCount, 0) || 0;
  const totalContacts = results?.reduce((acc, r) => acc + r.contactCount, 0) || 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="text-center py-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <ClipboardList className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Resultados de Encuestas
          </h1>
          <p className="text-muted-foreground text-lg">
            Estadísticas públicas de encuestas disponibles
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Encuestas Activas
              </CardTitle>
              <div className="p-2 rounded-full bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{results?.length || 0}</div>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total de Respuestas
              </CardTitle>
              <div className="p-2 rounded-full bg-chart-1/10">
                <MessageSquare className="h-5 w-5 text-chart-1" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalResponses}</div>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Participantes
              </CardTitle>
              <div className="p-2 rounded-full bg-secondary/10">
                <BarChart3 className="h-5 w-5 text-secondary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalContacts}</div>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4">Encuestas Disponibles</h2>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2 mt-2" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : results && results.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.map(({ survey, responseCount, contactCount }) => (
                <Card key={survey.id} className="hover-elevate">
                  <CardHeader>
                    <CardTitle className="line-clamp-2">{survey.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {survey.description || "Sin descripción"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Respuestas:</span>
                      <Badge variant="default" className="bg-primary">
                        {responseCount}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Participantes:</span>
                      <Badge variant="default" className="bg-secondary">
                        {contactCount}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Creada:</span>
                      <span className="text-foreground">
                        {new Date(survey.createdAt).toLocaleDateString("es-ES")}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <ClipboardList className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  No hay encuestas disponibles
                </h3>
                <p className="text-muted-foreground">
                  Las encuestas aparecerán aquí cuando estén activas
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
