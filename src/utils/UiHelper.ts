import LockIcon from '@components/icons/lock';
import PlanetIcon from '@components/icons/planet';
import { PrivacyType } from "@api/dtos";

export function privacyIcon(privacy: PrivacyType) : React.ComponentType<any> {
    switch (privacy) {
        case PrivacyType.Public:
            return PlanetIcon;
        case PrivacyType.Private:
            return LockIcon;
        default:
            return PlanetIcon;
    }
}