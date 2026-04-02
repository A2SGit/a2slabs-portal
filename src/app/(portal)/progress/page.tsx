import * as React from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { IndianRupee, Briefcase, CheckCircle2 } from "lucide-react"
import { getLeads } from "@/lib/actions/leads"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export const dynamic = "force-dynamic"

export default async function ProgressPage() {
  const leads = await getLeads()
  
  // A lead is "Ongoing" if their status is exactly "Ongoing"
  const ongoingLeads = leads.filter((lead) => lead.status === "Ongoing")
  
  // A lead is "Completed" if their status is exactly "Completed"
  const completedLeads = leads.filter((lead) => lead.status === "Completed")

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Project Progress</h1>
        <p className="text-muted-foreground">Track the delivery of services for ongoing and completed projects.</p>
      </div>

      <Tabs defaultValue="ongoing" className="w-full">
        <TabsList className="grid w-full max-w-[400px] grid-cols-2">
          <TabsTrigger value="ongoing">Ongoing</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="ongoing" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {ongoingLeads.length > 0 ? (
              ongoingLeads.map((lead) => (
                <Card key={lead.id} className="bg-card">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs font-semibold text-yellow-700 border-yellow-200 bg-yellow-50 uppercase tracking-tight">
                        Ongoing
                      </Badge>
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <CardTitle className="mt-2 text-lg">{lead.name}</CardTitle>
                    <CardDescription>Contact: {lead.contact}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Budget</span>
                      <span className="font-semibold flex items-center gap-1">
                        <IndianRupee className="h-3 w-3" />
                        {(lead.budget || 0).toLocaleString()}
                      </span>
                    </div>

                    {lead.notes && (
                      <div className="text-sm text-muted-foreground pt-2 border-t">
                        <p className="font-medium mb-1">Notes</p>
                        <p className="line-clamp-3">{lead.notes}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full py-12 text-center border rounded-lg border-dashed bg-muted/10">
                <p className="text-muted-foreground">No ongoing projects found.</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          <div className="grid gap-4">
            {completedLeads.length > 0 ? (
              completedLeads.map((lead) => (
                <Card key={lead.id} className="bg-card border-l-4 border-l-green-500">
                  <CardHeader className="py-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{lead.name}</CardTitle>
                        <CardDescription>Contact: {lead.contact}</CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 font-semibold text-green-600">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Completed</span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="py-2 pb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground">Total Budget:</span>
                        <span className="font-semibold flex items-center gap-1">
                          <IndianRupee className="h-3 w-3" />
                          {(lead.budget || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    {lead.notes && (
                      <div className="text-sm text-muted-foreground mt-4 pt-2 border-t">
                        <p className="font-medium mb-1">Notes</p>
                        <p className="line-clamp-3">{lead.notes}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full py-12 text-center border rounded-lg border-dashed bg-muted/10">
                <p className="text-muted-foreground">No completed projects found.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
