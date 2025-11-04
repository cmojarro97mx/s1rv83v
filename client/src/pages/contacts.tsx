import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Users, Phone, CheckCircle2, XCircle } from "lucide-react";
import type { Contact, Survey } from "@shared/schema";

interface ContactWithSurvey extends Contact {
  survey?: Survey;
}

export default function Contacts() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: contacts, isLoading } = useQuery<ContactWithSurvey[]>({
    queryKey: ["/api/contacts"],
  });

  const filteredContacts = contacts?.filter(
    (contact) =>
      contact.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.whatsappNumber?.includes(searchTerm)
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Contactos</h1>
          <p className="text-muted-foreground mt-1">
            Todos los contactos capturados de tus encuestas
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total de Contactos
            </CardTitle>
            <div className="p-2 rounded-full bg-primary/10">
              <Users className="h-5 w-5 text-primary" />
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
              Con WhatsApp
            </CardTitle>
            <div className="p-2 rounded-full bg-secondary/10">
              <Phone className="h-5 w-5 text-secondary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {contacts?.filter((c) => c.whatsappNumber).length || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Verificados
            </CardTitle>
            <div className="p-2 rounded-full bg-chart-2/10">
              <CheckCircle2 className="h-5 w-5 text-chart-2" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {contacts?.filter((c) => c.isWhatsappVerified).length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o teléfono..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search-contacts"
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Contactos</CardTitle>
          <CardDescription>
            Contactos que proporcionaron su información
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
                  <Skeleton className="h-6 w-20" />
                </div>
              ))}
            </div>
          ) : filteredContacts && filteredContacts.length > 0 ? (
            <div className="space-y-3">
              {filteredContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                  data-testid={`contact-${contact.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium">{contact.name || "Anónimo"}</h3>
                      {contact.whatsappNumber && (
                        contact.isWhatsappVerified ? (
                          <CheckCircle2 className="h-4 w-4 text-secondary" />
                        ) : (
                          <XCircle className="h-4 w-4 text-muted-foreground" />
                        )
                      )}
                    </div>
                    {contact.whatsappNumber && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {contact.whatsappNumber}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(contact.submittedAt).toLocaleString("es-ES")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {contact.whatsappNumber && (
                      <Badge variant={contact.isWhatsappVerified ? "default" : "secondary"}>
                        {contact.isWhatsappVerified ? "Verificado" : "Sin verificar"}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">
                {searchTerm ? "No se encontraron contactos" : "No hay contactos"}
              </h3>
              <p className="text-muted-foreground">
                {searchTerm
                  ? "Intenta con otro término de búsqueda"
                  : "Los contactos aparecerán aquí cuando las personas respondan tus encuestas"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
