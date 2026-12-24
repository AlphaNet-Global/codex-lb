import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { UpstreamProxyEndpoint, UpstreamProxyEndpointCreateRequest } from "@/features/settings/schemas";

const SCHEME_OPTIONS = ["http", "https", "socks5", "socks5h"] as const;

type FormValues = {
  name: string;
  scheme: (typeof SCHEME_OPTIONS)[number];
  host: string;
  port: string;
  username: string;
  password: string;
};

export type ProxyEndpointDialogProps = {
  open: boolean;
  endpoint?: UpstreamProxyEndpoint;
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: UpstreamProxyEndpointCreateRequest) => Promise<unknown>;
};

type ProxyEndpointFormProps = Pick<ProxyEndpointDialogProps, "busy" | "onSubmit" | "endpoint"> & {
  onClose: () => void;
};

function ProxyEndpointForm({ busy, endpoint, onClose, onSubmit }: ProxyEndpointFormProps) {
  const [clearPassword, setClearPassword] = useState(false);
  const { t } = useTranslation();
  const formSchema = z.object({
    name: z.string().trim().min(1, t("upstreamProxy.validation.nameRequired")),
    scheme: z.enum(SCHEME_OPTIONS),
    host: z.string().trim().min(1, t("upstreamProxy.validation.hostRequired")),
    port: z.string().refine((value) => {
      const parsed = Number(value);
      return Number.isInteger(parsed) && parsed >= 1 && parsed <= 65535;
    }, t("upstreamProxy.validation.portInvalid")),
    username: z.string(),
    password: z.string(),
  });
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: endpoint?.name ?? "",
      scheme: endpoint?.scheme ?? "http",
      host: endpoint?.host ?? "",
      port: String(endpoint?.port ?? 8080),
      username: endpoint?.username ?? "",
      password: "",
    },
  });

  const handleSubmit = async (values: FormValues) => {
    const username = values.username.trim();
    const payload: UpstreamProxyEndpointCreateRequest = {
      name: values.name.trim(),
      scheme: values.scheme,
      host: values.host.trim(),
      port: Number(values.port),
      username: username ? username : null,
      isActive: endpoint?.isActive ?? true,
    };
    if (!endpoint || clearPassword || values.password) {
      payload.password = clearPassword ? null : values.password || null;
    } else if (
      endpoint.hasPassword &&
      (payload.scheme !== endpoint.scheme ||
        payload.host !== endpoint.host ||
        payload.port !== endpoint.port ||
        payload.username !== (endpoint.username ?? null))
    ) {
      form.setError("password", { message: t("upstreamProxy.endpointDialog.replacePassword") });
      return;
    }

    try {
      await onSubmit(payload);
    } catch {
      return;
    }

    onClose();
  };

  return (
    <Form {...form}>
      <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("apiKeys.table.name")}</FormLabel>
              <FormControl>
                <Input {...field} autoComplete="off" placeholder={t("upstreamProxy.endpointDialog.placeholders.name")} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-[8rem_minmax(0,1fr)]">
          <FormField
            control={form.control}
            name="scheme"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("upstreamProxy.endpointDialog.scheme")}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {SCHEME_OPTIONS.map((scheme) => (
                      <SelectItem key={scheme} value={scheme}>
                        {scheme}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="host"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("upstreamProxy.endpointDialog.host")}</FormLabel>
                <FormControl>
                  <Input {...field} autoComplete="off" placeholder="proxy.example.com" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="port"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("upstreamProxy.endpointDialog.port")}</FormLabel>
              <FormControl>
                <Input {...field} inputMode="numeric" autoComplete="off" placeholder="8080" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("upstreamProxy.endpointDialog.username")}</FormLabel>
                <FormControl>
                  <Input {...field} autoComplete="off" placeholder={t("upstreamProxy.optional")} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("auth.login.passwordLabel")}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="password"
                    autoComplete="new-password"
                    disabled={clearPassword}
                    placeholder={t(
                      endpoint?.hasPassword ? "upstreamProxy.endpointDialog.keepPassword" : "upstreamProxy.optional",
                    )}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {endpoint?.hasPassword ? (
          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={clearPassword}
              onCheckedChange={(checked) => {
                setClearPassword(checked === true);
                form.resetField("password");
              }}
            />
            {t("upstreamProxy.endpointDialog.clearPassword")}
          </label>
        ) : null}

        <DialogFooter className="mt-2">
          <Button type="submit" disabled={busy || form.formState.isSubmitting}>
            {t(endpoint ? "common.actions.save" : "upstreamProxy.actions.createEndpoint")}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

export function ProxyEndpointDialog({ open, endpoint, busy, onOpenChange, onSubmit }: ProxyEndpointDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {t(endpoint ? "upstreamProxy.endpointDialog.editTitle" : "upstreamProxy.endpointDialog.title")}
            </DialogTitle>
            <DialogDescription>
              {t(endpoint ? "upstreamProxy.endpointDialog.editDescription" : "upstreamProxy.endpointDialog.description")}
            </DialogDescription>
          </DialogHeader>
          <ProxyEndpointForm endpoint={endpoint} busy={busy} onClose={() => onOpenChange(false)} onSubmit={onSubmit} />
        </DialogContent>
      ) : null}
    </Dialog>
  );
}
