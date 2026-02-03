import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Settings, Store, Coins, Power, Users, Clock, 
  Save, Shield, Bell
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const AdminSettings = () => {
  const { toast } = useToast();

  const handleSave = () => {
    toast({
      title: "Settings saved",
      description: "Your changes have been applied",
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Configure your gaming cafe</p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="general">
        <TabsList className="bg-secondary">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="power">Power Policies</TabsTrigger>
          <TabsTrigger value="staff">Staff</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="mt-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="w-5 h-5 text-primary" />
                Cafe Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="cafe-name" className="text-sm text-muted-foreground">Cafe Name</label>
                  <Input id="cafe-name" name="cafeName" defaultValue="Arcade OS Gaming Zone" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="contact-phone" className="text-sm text-muted-foreground">Contact Phone</label>
                  <Input id="contact-phone" name="contactPhone" defaultValue="+91 98765 43210" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="contact-email" className="text-sm text-muted-foreground">Contact Email</label>
                  <Input id="contact-email" name="contactEmail" defaultValue="hello@arcadeos.com" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="cafe-address" className="text-sm text-muted-foreground">Address</label>
                  <Input id="cafe-address" name="cafeAddress" defaultValue="123 Gaming Street, Tech City" />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="opening-time" className="text-sm text-muted-foreground">Opening Time</label>
                  <Input id="opening-time" name="openingTime" type="time" defaultValue="10:00" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="closing-time" className="text-sm text-muted-foreground">Closing Time</label>
                  <Input id="closing-time" name="closingTime" type="time" defaultValue="23:00" />
                </div>
              </div>

              <Button onClick={handleSave}>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pricing Settings */}
        <TabsContent value="pricing" className="mt-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-primary" />
                Pricing Rules
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="coin-rate" className="text-sm text-muted-foreground">Coin Rate (per minute)</label>
                  <Input id="coin-rate" name="coinRate" type="number" defaultValue="1" />
                  <p className="text-xs text-muted-foreground">Coins earned per minute of playtime</p>
                </div>
                <div className="space-y-2">
                  <label htmlFor="signup-bonus" className="text-sm text-muted-foreground">Signup Bonus</label>
                  <Input id="signup-bonus" name="signupBonus" type="number" defaultValue="50" />
                  <p className="text-xs text-muted-foreground">Coins given on new registration</p>
                </div>
                <div className="space-y-2">
                  <label htmlFor="hourly-rate" className="text-sm text-muted-foreground">Hourly Rate (₹)</label>
                  <Input id="hourly-rate" name="hourlyRate" type="number" defaultValue="60" />
                  <p className="text-xs text-muted-foreground">Default billing rate per hour</p>
                </div>
                <div className="space-y-2">
                  <label htmlFor="overtime-multiplier" className="text-sm text-muted-foreground">Overtime Multiplier</label>
                  <Input id="overtime-multiplier" name="overtimeMultiplier" type="number" step="0.1" defaultValue="1.5" />
                  <p className="text-xs text-muted-foreground">Rate multiplier after session limit</p>
                </div>
              </div>

              <Button onClick={handleSave}>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Power Policies */}
        <TabsContent value="power" className="mt-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Power className="w-5 h-5 text-primary" />
                Power Policies
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/30">
                  <div>
                    <label htmlFor="power-on-session" className="font-medium">Power ON with Session Start</label>
                    <div id="power-on-session-description" className="text-sm text-muted-foreground">
                      Automatically turn on station power when session starts
                    </div>
                  </div>
                  <Switch
                    id="power-on-session"
                    name="powerOnSession"
                    defaultChecked
                    aria-describedby="power-on-session-description"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/30">
                  <div>
                    <label htmlFor="auto-power-off" className="font-medium">Auto Power OFF</label>
                    <div id="auto-power-off-description" className="text-sm text-muted-foreground">
                      Automatically turn off power when session ends
                    </div>
                  </div>
                  <Switch
                    id="auto-power-off"
                    name="autoPowerOff"
                    defaultChecked
                    aria-describedby="auto-power-off-description"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/30">
                  <div>
                    <label htmlFor="allow-overtime" className="font-medium">Allow Overtime</label>
                    <div id="allow-overtime-description" className="text-sm text-muted-foreground">
                      Allow sessions to continue past booked time
                    </div>
                  </div>
                  <Switch
                    id="allow-overtime"
                    name="allowOvertime"
                    defaultChecked
                    aria-describedby="allow-overtime-description"
                  />
                </div>

                <div className="p-4 rounded-xl bg-secondary/30">
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="grace-period" className="font-medium">Grace Period</label>
                  </div>
                  <div className="text-sm text-muted-foreground mb-3">
                    Time allowed after session ends before power OFF
                  </div>
                  <Select defaultValue="5" name="gracePeriod">
                    <SelectTrigger id="grace-period" className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      <SelectItem value="2">2 minutes</SelectItem>
                      <SelectItem value="5">5 minutes</SelectItem>
                      <SelectItem value="10">10 minutes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={handleSave}>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Staff Management */}
        <TabsContent value="staff" className="mt-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Staff Management
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 rounded-xl bg-secondary/30">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium">Admin User</div>
                    <div className="text-sm text-muted-foreground">admin@arcadeos.com</div>
                  </div>
                  <div className="ml-auto">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                      Owner
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p>Staff management coming soon</p>
                <p className="text-sm">Add and manage staff accounts with role-based access</p>
              </div>

              <Button variant="outline" className="w-full">
                <Users className="w-4 h-4 mr-2" />
                Add Staff Member
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminSettings;
