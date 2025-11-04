import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PlusCircle, FileText, Users, BarChart3, TrendingUp } from "lucide-react";
import type { Survey } from "@shared/schema";

interface DashboardStats {
  totalSurveys: number;
  activeSurveys: number;
  totalResponses: number;
  totalContacts: number;
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: recentSurveys, isLoading: surveysLoading } = useQuery<Survey[]>({
    queryKey: ["/api/surveys"],
  });

  const statCards = [
    {
      title: "Total de Encuestas",
      value: stats?.totalSurveys ?? 0,
      icon: FileText,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Encuestas Activas",
      value: stats?.activeSurveys ?? 0,
      icon: TrendingUp,
      color: "text-secondary",
      bgColor: "bg-secondary/10",
    },
    {
      title: "Total de Respuestas",
      value: stats?.totalResponses ?? 0,
      icon: BarChart3,
      color: "text-chart-4",
      bgColor: "bg-chart-4/10",
    },
    {
      title: "Contactos Capturados",
      value: stats?.totalContacts ?? 0,
      icon: Users,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Panel Principal</h1>
          <p className="text-muted-foreground mt-1">
            Bienvenido a tu gestor de encuestas
          </p>
        </div>
        <Button asChild data-testid="button-create-survey">
          <Link href="/surveys/new">
            <PlusCircle className="h-5 w-5 mr-2" />
            Nueva Encuesta
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsLoading ? (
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
                <div className="text-2xl font-bold" data-testid={`stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.value}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Encuestas Recientes</CardTitle>
          <CardDescription>Tus encuestas creadas recientemente</CardDescription>
        </CardHeader>
        <CardContent>
          {surveysLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="h-9 w-24" />
                </div>
              ))}
            </div>
          ) : recentSurveys && recentSurveys.length > 0 ? (
            <div className="space-y-3">
              {recentSurveys.slice(0, 5).map((survey) => (
                <div
                  key={survey.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                  data-testid={`survey-card-${survey.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{survey.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {survey.isActive ? (
                        <span className="text-secondary">Activa</span>
                      ) : (
                        <span className="text-muted-foreground">Inactiva</span>
                      )}
                      {" • "}
                      {new Date(survey.createdAt).toLocaleDateString("es-ES")}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    data-testid={`button-view-survey-${survey.id}`}
                  >
                    <Link href={`/surveys/${survey.id}`}>Ver Detalles</Link>
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No tienes encuestas aún</h3>
              <p className="text-muted-foreground mb-4">
                Crea tu primera encuesta para comenzar
              </p>
              <Button asChild>
                <Link href="/surveys/new">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Crear Encuesta
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
