import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { api, Course } from "@/lib/mock-data";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Clock, Users, ArrowRight } from "lucide-react";
import courseBg from "@assets/generated_images/abstract_soft_geometric_shapes_in_blue_and_white_for_course_background.png";

export default function Dashboard() {
  const { data: courses, isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: api.getCourses,
  });

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-[350px] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground font-display">
            Explore Courses
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Expand your knowledge with our curated curriculum.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {courses?.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>

      {courses?.length === 0 && (
        <div className="text-center py-20 bg-muted/20 rounded-3xl border border-dashed border-border">
          <h3 className="text-xl font-semibold mb-2">No courses found</h3>
          <p className="text-muted-foreground">Check back later for new content.</p>
        </div>
      )}
    </div>
  );
}

function CourseCard({ course }: { course: Course }) {
  return (
    <Card className="group overflow-hidden border-none shadow-lg shadow-primary/5 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 flex flex-col h-full bg-card hover:-translate-y-1">
      <div className="relative h-48 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
        <img 
          src={courseBg} 
          alt={course.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute bottom-4 left-4 z-20">
          <Badge variant="secondary" className="mb-2 bg-white/90 text-primary hover:bg-white backdrop-blur-sm shadow-sm">
            {course.tags[0] || "Course"}
          </Badge>
        </div>
      </div>
      
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="line-clamp-1 text-xl font-display group-hover:text-primary transition-colors">
            {course.title}
          </CardTitle>
          <span className="font-bold text-lg text-primary">
            ${course.price}
          </span>
        </div>
        <CardDescription className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          <Users className="h-3 w-3" /> {course.instructor}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex-grow">
        <p className="text-muted-foreground line-clamp-3 text-sm leading-relaxed">
          {course.description}
        </p>
      </CardContent>
      
      <CardFooter className="pt-2 pb-6">
        <Link href={`/course/${course.id}`} className="w-full">
          <Button className="w-full gap-2 font-semibold shadow-md shadow-primary/20 group-hover:shadow-primary/30">
            View Details <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
