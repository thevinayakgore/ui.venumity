import {
  Card,
  CardTitle,
  CardImage,
  CardHeader,
  CardContent,
  CardDescription,
} from "./index";

export default function ProjectOverviewCardDemo() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Project Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <CardImage src="/banner2.webp" alt="Project Banner" />
        <CardDescription>
          Complete overview of the Q3 project metrics and team performance.
        </CardDescription>
      </CardContent>
    </Card>
  );
}
