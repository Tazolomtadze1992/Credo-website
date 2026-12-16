// A button and the link beside it. They wrap when there is no room. The distance from what is above comes from the place it stands in (className).
import a from './Actions.module.css';

export default function Actions({ className = '', children }) { return <div className={`${a.actions} ${className}`.trim()}>{children}</div>; }
