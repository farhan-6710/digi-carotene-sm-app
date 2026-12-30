import { RoleScopeChoice } from "@/components/roles/RoleScopeChoice";
import { SettingSwitch } from "@/components/settings/SettingSwitch";
import { Checkbox } from "@/components/ui/checkbox";
import { allowEverything } from "@/utils/roles/rolePermissions";

// One thing the role may do on the screen: a checkbox, and below it how far it goes. scope: "all", "own" or undefined for off
function RoleActionField({ action, scope, onChange }) {
  return (
    <div>
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 sm:min-h-9">
        <Checkbox checked={Boolean(scope)} onCheckedChange={(isOn) => onChange(isOn ? "all" : undefined)} />
        {action.label}
      </label>
      {action.own && scope ? (
        <div className="pl-7.5">
          <RoleScopeChoice action={action} value={scope} onChange={onChange} />
        </div>
      ) : null}
    </div>
  );
}

// One screen in the role form: the switch that opens it, and below it what the role may do there.
// screen: from SCREENS. allowed: { read: "own", create: "all" }, or undefined when the screen is off
export function RoleScreenFields({ screen, allowed, onChange }) {
  const [readAction, ...otherActions] = screen.actions;
  const changeAction = (id, scope) => onChange({ ...allowed, [id]: scope });

  return (
    <li className="py-1">
      <SettingSwitch
        label={screen.label}
        description={readAction.label}
        checked={Boolean(allowed)}
        onCheckedChange={(isOn) => onChange(isOn ? allowEverything(screen) : undefined)}
      />

      {allowed && (readAction.own || otherActions.length > 0) ? (
        <div className="mb-3 space-y-1 border-l-2 pl-4">
          {readAction.own ? (
            <RoleScopeChoice action={readAction} value={allowed.read} onChange={(scope) => changeAction("read", scope)} />
          ) : null}
          {otherActions.map((action) => (
            <RoleActionField
              key={action.id}
              action={action}
              scope={allowed[action.id]}
              onChange={(scope) => changeAction(action.id, scope)}
            />
          ))}
        </div>
      ) : null}
    </li>
  );
}
