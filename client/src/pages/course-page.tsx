import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { api, Course } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Save, Trash2, Edit2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import courseBg from "@assets/generated_images/abstract_soft_geometric_shapes_in_blue_and_white_for_course_background.png";

// Schema for the form (inputs)
const formSchema = z.object({
  title: z.string().min(5, "Title is too short"),
  description: z.string().min(20, "Description is too short"),
  instructor: z.string().min(2, "Instructor name is required"),
  price: z.coerce.number().min(0, "Price must be positive"),
  tags: z.string(), // Keep as string for input
});

type FormValues = z.infer<typeof formSchema>;

export default function CoursePage() {
  const [match, params] = useRoute("/course/:id");
  const isNew = params?.id === undefined && window.location.pathname === "/courses/new";
  const id = params?.id;
  const [isEditing, setIsEditing] = useState(isNew);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: course, isLoading } = useQuery({
    queryKey: ["course", id],
    queryFn: () => api.getCourse(id!),
    enabled: !!id,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      instructor: "",
      price: 0,
      tags: "",
    },
  });

  useEffect(() => {
    if (course) {
      form.reset({
        ...course,
        tags: course.tags.join(", "),
      });
    }
  }, [course, form]);

  const createMutation = useMutation({
    mutationFn: api.createCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      toast({ title: "Success", description: "Course created successfully" });
      setLocation("/dashboard");
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: Partial<Course>) => api.updateCourse(id!, data),
    onSuccess: (updated) => {
      queryClient.setQueryData(["course", id], updated);
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      toast({ title: "Success", description: "Course updated successfully" });
      setIsEditing(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.deleteCourse(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      toast({ title: "Deleted", description: "Course removed successfully" });
      setLocation("/dashboard");
    },
  });

  const onSubmit = (data: FormValues) => {
    // Transform tags string to array
    const tagsArray = data.tags.split(',').map(t => t.trim()).filter(Boolean);
    const payload = { ...data, tags: tagsArray };

    if (isNew) {
      createMutation.mutate(payload);
    } else {
      updateMutation.mutate(payload);
    }
  };

  if (isLoading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>;
  if (!isNew && !course) return <div className="text-center p-20">Course not found</div>;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => window.history.back()} className="gap-2 pl-0 hover:bg-transparent hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Button>
      </div>

      {isEditing ? (
        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold font-display">{isNew ? "Create New Course" : "Edit Course"}</h1>
          </div>
          
          <div className="bg-card border border-border/50 rounded-2xl shadow-sm p-6 sm:p-10">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Advanced React Patterns" {...field} className="text-lg font-medium" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="instructor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Instructor Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Dr. Smith" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price ($)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="49.99" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe the course content..." 
                          className="min-h-[150px] resize-y" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tags (comma separated)</FormLabel>
                      <FormControl>
                        <Input placeholder="React, Frontend, Design" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-4 pt-4">
                  {!isNew && (
                    <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                      Cancel
                    </Button>
                  )}
                  <Button type="submit" className="min-w-[120px]" disabled={createMutation.isPending || updateMutation.isPending}>
                    {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    <Save className="mr-2 h-4 w-4" />
                    {isNew ? "Create Course" : "Save Changes"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      ) : (
        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
          {/* Hero Section */}
          <div className="relative rounded-3xl overflow-hidden aspect-[21/9] shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
            <img src={courseBg} alt={course?.title} className="w-full h-full object-cover" />
            
            <div className="absolute bottom-0 left-0 p-8 z-20 text-white w-full">
               <div className="flex flex-wrap gap-2 mb-4">
                 {course?.tags.map(tag => (
                   <Badge key={tag} className="bg-white/20 hover:bg-white/30 text-white border-none backdrop-blur-md">
                     {tag}
                   </Badge>
                 ))}
               </div>
               <h1 className="text-4xl md:text-5xl font-bold font-display mb-2">{course?.title}</h1>
               <p className="text-white/90 text-xl font-medium">with {course?.instructor}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-card rounded-2xl p-8 shadow-sm border border-border/50">
                <h2 className="text-2xl font-bold mb-4 font-display">About this course</h2>
                <div className="prose prose-blue max-w-none text-muted-foreground leading-relaxed">
                  {course?.description.split('\n').map((p, i) => (
                    <p key={i} className="mb-4">{p}</p>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-6 shadow-lg shadow-primary/5 border border-border/50 sticky top-24">
                <div className="text-3xl font-bold text-primary mb-6">
                  ${course?.price}
                </div>
                
                <Button className="w-full text-lg h-12 mb-4 shadow-md shadow-primary/20">
                  Enroll Now
                </Button>
                
                <p className="text-xs text-center text-muted-foreground mb-6">
                  30-day money-back guarantee. Full lifetime access.
                </p>

                <Separator className="my-6" />

                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" onClick={() => setIsEditing(true)}>
                      <Edit2 className="mr-2 h-4 w-4" /> Edit
                    </Button>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="icon" className="shrink-0">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the course "{course?.title}".
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteMutation.mutate()} className="bg-destructive hover:bg-destructive/90">
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
