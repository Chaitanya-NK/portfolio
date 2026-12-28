import { PageHeader, type PageHeaderProps } from "@/components/kinetic/page-header";

/** Standard admin page header: Admin › page breadcrumb, title, one-line description and optional actions. */
export function AdminHeader({ title, description, actions, crumbs }: { title: string; description?: React.ReactNode; actions?: React.ReactNode; crumbs?: { label: string; href?: string }[] }) {
  const breadcrumbs: PageHeaderProps["breadcrumbs"] = title === "Dashboard" ? undefined : [{ label: "Admin", href: "/admin" }, ...(crumbs ?? []), { label: title }];
  return <PageHeader title={title} description={description} actions={actions} breadcrumbs={breadcrumbs} className="mb-6 pt-0 [&_h1]:text-2xl" />;
}
