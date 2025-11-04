import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, TrendingUp, Users, FileText } from "lucide-react";
import type { Survey } from "@shared/schema";

interface AnalyticsData {
  totalSurveys: number;
  activeSurveys: number;
  totalResponses: number;
  totalContacts: number;
  topSurveys: Array<{
    survey: Survey;
    responseCount: number;
    contactCount: number;
  }>;
}

export default function Analytics() {
  const { data: analytics, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics"],
  });

  const statCards = [
    {
      title: "Total de Encuestas",
      value: analytics?.totalSurveys ?? 0,
      icon: FileText,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Encuestas Activas",
      value: analytics?.activeSurveys ?? 0,
      icon: TrendingUp,
      color: "text-secondary",
      bgColor: "bg-secondary/10",
    },
    {
      title: "Total de Respuestas",
      value: analytics?.totalResponses ?? 0,
      icon: BarChart3,
      color: "text-chart-1",
      bgColor: "bg-chart-1/10",
    },
    {
      title: "Total de Contactos",
      value: analytics?.totalContacts ?? 0,
      icon: Users,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Análisis</h1>
        <p className="text-muted-foreground mt-1">
          Estadísticas generales de tus encuestas
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-10 rounded-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))
        ) : (
          statCards.map((stat) => (
            <Card key={stat.title} className="hover-elevate">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Encuestas Más Populares</CardTitle>
          <CardDescription>
            Encuestas con más respuestas y contactos
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="h-8 w-24" />
                </div>
              ))}
            </div>
          ) : analytics && analytics.topSurveys && analytics.topSurveys.length > 0 ? (
            <div className="space-y-3">
              {analytics.topSurveys.map(({ survey, responseCount, contactCount }) => (
                <div
                  key={survey.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{survey.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {responseCount} respuesta{responseCount !== 1 ? "s" : ""} •{" "}
                      {contactCount} contacto{contactCount !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <div className="text-center">
                      <div className="font-bold text-primary">{responseCount}</div>
                      <div className="text-xs text-muted-foreground">Respuestas</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-secondary">{contactCount}</div>
                      <div className="text-xs text-muted-foreground">Contactos</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No hay datos disponibles</h3>
              <p className="text-muted-foreground">
                Las estadísticas aparecerán cuando tengas encuestas con respuestas
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
